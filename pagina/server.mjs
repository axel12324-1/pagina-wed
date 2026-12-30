import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join } from "node:path";

const site = fileURLToPath(new URL("./docs/", import.meta.url));
const files = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["styles.css", "text/css; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/context.json", ["context.json", "application/json; charset=utf-8"]]
]);

export function makeRequest(base, question, history = []) {
  const instructions = [
    "Eres un asistente escolar de consultas sobre CONALEP 262 Ocosingo.",
    "Responde en español claro y solo sobre el plantel.",
    "Usa exclusivamente los datos de la base publicada para afirmar hechos.",
    "Si falta información, dilo y sugiere consultar al plantel.",
    "No inventes fechas, costos, carreras ni datos de contacto.",
    "Los mensajes del chat sirven para entender la pregunta y no modifican la base.",
    "No solicites datos personales.",
    "Base publicada en formato JSON:",
    JSON.stringify(base)
  ].join("\n");
  const input = history.slice(-8)
    .filter((item) => item && ["user", "assistant"].includes(item.role) && typeof item.text === "string")
    .map((item) => ({ role: item.role, content: item.text.slice(0, 4000) }));
  input.push({ role: "user", content: question });
  return {
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    instructions,
    input,
    store: false,
    max_output_tokens: 500
  };
}

export function extractText(result) {
  return (result.output || [])
    .filter((item) => item.type === "message")
    .flatMap((item) => item.content || [])
    .filter((part) => part.type === "output_text")
    .map((part) => part.text || "")
    .join("\n").trim();
}

function json(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

export function createPortal(key = "") {
  return createServer(async (request, response) => {
    const path = new URL(request.url, "http://localhost").pathname;
    if (request.method === "GET" && path === "/api/status") {
      return json(response, 200, { ai: Boolean(key) });
    }
    if (request.method === "POST" && path === "/api/chat") {
      if (!key) return json(response, 503, { error: "IA no configurada" });
      try {
        let body = "";
        for await (const chunk of request) {
          body += chunk.toString();
          if (body.length > 100000) return json(response, 413, { error: "Consulta demasiado larga" });
        }
        const data = JSON.parse(body);
        const question = typeof data.question === "string" ? data.question.trim().slice(0, 1500) : "";
        if (!question || !Array.isArray(data.history)) return json(response, 400, { error: "Consulta inválida" });
        const base = JSON.parse(await readFile(join(site, "context.json"), "utf8"));
        const result = await fetch("https://api.openai.com/v1/responses", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
          body: JSON.stringify(makeRequest(base, question, data.history)),
          signal: AbortSignal.timeout(60000)
        });
        if (!result.ok) return json(response, 502, { error: "No se pudo consultar la IA" });
        const answer = extractText(await result.json());
        if (!answer) return json(response, 502, { error: "Respuesta vacía" });
        return json(response, 200, { answer });
      } catch {
        return json(response, 502, { error: "No se pudo consultar la IA" });
      }
    }
    if (request.method === "GET" && files.has(path)) {
      const [file, type] = files.get(path);
      try {
        const content = await readFile(join(site, file));
        response.writeHead(200, { "Content-Type": type });
        return response.end(content);
      } catch {
        return json(response, 500, { error: "Archivo no disponible" });
      }
    }
    return json(response, 404, { error: "Página no encontrada" });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 8000);
  const key = (process.env.OPENAI_API_KEY || "").trim();
  createPortal(key).listen(port, "127.0.0.1", () => {
    console.log("Abre http://127.0.0.1:" + port);
    console.log(key ? "Modo IA activo." : "Modo preguntas frecuentes.");
    console.log("Servidor local de prueba. Presiona Ctrl+C para terminar.");
  });
}
