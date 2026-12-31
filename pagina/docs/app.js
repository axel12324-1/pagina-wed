"use strict";
const $ = (id) => document.getElementById(id);
const messages = $("messages");
const profiles = new Map();
const busy = new Set();
let owner = "guest";
let profile = { name: "Visitante", editor: false };
let current;
let context = { entries: [] };
let aiAvailable = false;
let ready = false;

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable. */ }
}
function id() {
  return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
}
function group(key) {
  if (!profiles.has(key)) {
    const saved = key === "guest" ? null : read("conalep262:profile:" + key);
    profiles.set(key, saved && Array.isArray(saved.chats) ? saved : { chats: [] });
  }
  return profiles.get(key);
}
function save(key) {
  if (key !== "guest") write("conalep262:profile:" + key, group(key));
}
function newChat() {
  current = { id: id(), owner, title: "Nueva conversación", items: [], date: new Date().toISOString() };
  group(owner).chats.unshift(current);
  save(owner);
  render();
}
function render() {
  messages.replaceChildren();
  appendBubble("bot", "¡Hola! Soy el asistente de consultas del CONALEP 262 Ocosingo. Puedo orientarte sobre el plantel. ¿Qué deseas saber?");
  for (const item of current.items) appendBubble(item.role, item.text);
  if (busy.has(current.id)) appendBubble("bot", "Preparando respuesta…");
  $("suggestions").hidden = current.items.length > 0;
  $("profile-bar").hidden = owner === "guest";
  $("profile-name").textContent = profile.name + (profile.editor ? " · Editor de prueba" : " · Perfil de prueba");
  $("editor-open").hidden = !profile.editor;
  $("login-open").textContent = owner === "guest" ? "Iniciar sesión" : profile.name;
  $("question").disabled = !ready || busy.has(current.id);
  $("chat-form").querySelector("button").disabled = !ready || busy.has(current.id);
}
function appendBubble(role, text) {
  const bubble = document.createElement("div");
  bubble.className = "message " + (role === "user" ? "user" : "bot");
  const speaker = document.createElement("span");
  speaker.className = "speaker";
  speaker.textContent = role === "user" ? "Tú" : "Asistente";
  bubble.append(speaker, document.createTextNode(text));
  messages.append(bubble);
  messages.scrollTop = messages.scrollHeight;
}
function normalize(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}
function faqAnswer(question) {
  const q = normalize(question);
  const ranked = context.entries.map((entry) => {
    const hits = (entry.keywords || []).filter((word) => word && q.includes(normalize(word)));
    return { entry, score: hits.reduce((total, word) => total + normalize(word).length, 0) };
  }).sort((a, b) => b.score - a.score);
  return ranked.length && ranked[0].score > 0
    ? ranked[0].entry.answer
    : "Todavía no tengo información confirmada sobre eso. Consulta directamente con el plantel o prueba una pregunta sobre inscripción, carreras o ubicación.";
}
async function send(question) {
  const q = question.trim().slice(0, 1500);
  if (!q || !ready || busy.has(current.id)) return;
  const chat = current;
  const previous = chat.items.slice(-8).map((item) => ({ role: item.role, text: item.text }));
  chat.items.push({ role: "user", text: q });
  if (chat.items.length === 1) chat.title = q.slice(0, 55);
  busy.add(chat.id);
  $("question").value = "";
  save(chat.owner);
  render();
  let answer;
  try {
    if (aiAvailable) {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, history: previous })
      });
      if (!response.ok) throw new Error("No se pudo consultar la IA.");
      const data = await response.json();
      answer = data.answer;
      if (!answer) throw new Error("Respuesta vacía.");
      $("mode").textContent = "IA conectada";
    } else {
      answer = faqAnswer(q);
    }
  } catch {
    if (aiAvailable) $("mode").textContent = "IA sin respuesta";
    answer = "No fue posible consultar la IA en este momento. " + faqAnswer(q);
  }
  chat.items.push({ role: "assistant", text: answer });
  busy.delete(chat.id);
  save(chat.owner);
  if (current === chat) {
    render();
    $("question").focus();
  }
}
function enter(key, name, editor) {
  owner = key;
  profile = { name, editor };
  const chats = group(owner).chats;
  $("login-dialog").close();
  if (chats.length) { current = chats[0]; render(); } else newChat();
}
$("login-open").addEventListener("click", () => $("login-dialog").showModal());
$("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("nickname").value.trim();
  if (!name) return;
  enter("student:" + normalize(name), name, false);
  $("nickname").value = "";
});
$("editor-login").addEventListener("click", () => enter("editor", "Editor", true));
$("logout").addEventListener("click", () => {
  owner = "guest";
  profile = { name: "Visitante", editor: false };
  profiles.delete("guest");
  newChat();
});
$("new-chat").addEventListener("click", newChat);
$("chat-form").addEventListener("submit", (event) => { event.preventDefault(); send($("question").value); });
document.querySelectorAll("[data-question]").forEach((button) => {
  button.addEventListener("click", () => send(button.dataset.question));
});
document.querySelectorAll("[data-close]").forEach((button) => {
  button.setAttribute("aria-label", "Cerrar");
  button.addEventListener("click", () => button.closest("dialog").close());
});
$("history-open").addEventListener("click", () => {
  const list = $("history-list");
  list.replaceChildren();
  for (const chat of group(owner).chats) {
    const button = document.createElement("button");
    button.className = "outline";
    button.textContent = chat.title;
    button.addEventListener("click", () => {
      current = chat;
      $("history-dialog").close();
      render();
    });
    list.append(button);
  }
  $("history-dialog").showModal();
});

function addEntry(entry = { question: "", answer: "", keywords: [] }) {
  const row = document.createElement("div");
  row.className = "entry";
  const fields = [
    ["Pregunta", "input", entry.question || ""],
    ["Respuesta", "textarea", entry.answer || ""],
    ["Palabras clave separadas por comas", "input", (entry.keywords || []).join(", ")]
  ];
  for (const [labelText, tag, value] of fields) {
    const label = document.createElement("label");
    label.textContent = labelText;
    const input = document.createElement(tag);
    input.value = value;
    label.append(input);
    row.append(label);
  }
  const remove = document.createElement("button");
  remove.className = "outline";
  remove.textContent = "Quitar";
  remove.addEventListener("click", () => row.remove());
  row.append(remove);
  $("editor-fields").append(row);
}
$("editor-open").addEventListener("click", () => {
  $("editor-fields").replaceChildren();
  $("editor-status").textContent = "";
  context.entries.forEach(addEntry);
  $("editor-dialog").showModal();
});
$("add-entry").addEventListener("click", () => addEntry());
$("export-context").addEventListener("click", () => {
  const entries = [...$("editor-fields").querySelectorAll(".entry")].map((row) => {
    const [q, a, k] = row.querySelectorAll("input, textarea");
    return { question: q.value.trim(), answer: a.value.trim(), keywords: k.value.split(",").map((s) => s.trim()).filter(Boolean) };
  });
  if (!entries.length || entries.some((e) => !e.question || !e.answer || !e.keywords.length)) {
    $("editor-status").textContent = "Completa la pregunta, respuesta y palabras clave de cada entrada.";
    return;
  }
  const blob = new Blob([JSON.stringify({ entries }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "context.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("editor-status").textContent = "Archivo preparado. Reemplaza docs/context.json y vuelve a publicar.";
});

async function initialize() {
  newChat();
  try {
    let data = window.CONalepEmbeddedContext;
    if (!data) {
      const response = await fetch("./context.json");
      if (!response.ok) throw new Error("Base no disponible");
      data = await response.json();
    }
    if (!Array.isArray(data.entries)) throw new Error("Base inválida");
    context = data;
    if (["http:", "https:"].includes(location.protocol) && !location.hostname.endsWith(".github.io")) {
      try {
        const status = await fetch("/api/status");
        if (status.ok) aiAvailable = Boolean((await status.json()).ai);
      } catch { /* Static hosting uses the FAQ mode. */ }
    }
    $("mode").textContent = aiAvailable ? "IA configurada" : "Modo preguntas frecuentes";
    ready = true;
  } catch {
    $("mode").textContent = "No se pudo cargar la base";
    messages.append(document.createTextNode("Abre la página desde un servidor local o GitHub Pages para cargar la información."));
  }
  render();
}
initialize();
