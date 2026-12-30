# Asistente escolar de prueba · CONALEP 262 Ocosingo

Portal independiente de demostración para preguntas sobre el plantel. Incluye diseño adaptable, preguntas frecuentes, perfiles por apodo, conversaciones separadas y un editor de la base de información. No es un sitio oficial del CONALEP.

## Abrir rápidamente

Abre `conalep-262-demo.html` con tu navegador. Este archivo funciona con preguntas frecuentes sin instalar nada. Si cambias la base del proyecto, puedes regenerarlo con `node build-standalone.mjs`.

## Probar en la computadora

1. Instala Node.js 18 o posterior si todavía no lo tienes.
2. Abre una terminal en la carpeta que contiene `server.mjs`.
3. Ejecuta `node server.mjs`.
4. Abre [http://127.0.0.1:8000](http://127.0.0.1:8000).

El modo inicial responde mediante las preguntas frecuentes de `docs/context.json`. Para terminar, presiona Ctrl+C en la terminal.

## Probar con IA

La conexión es opcional y usa la API de OpenAI. Las llamadas pueden tener costo. Requiere una clave de API y acceso al modelo elegido.

En PowerShell, dentro de esta carpeta, introduce la clave cuando se solicite y luego inicia el servidor.

```powershell
$env:OPENAI_API_KEY = Read-Host "Clave de API de OpenAI"
node server.mjs
```

Al abrir la página, el encabezado mostrará «IA conectada». El modelo predeterminado es `gpt-4.1-mini`. Puedes elegir otro modelo compatible mediante la variable `OPENAI_MODEL`. Consulta la [documentación de la API](https://developers.openai.com/api/docs/guides/text).

Las preguntas y hasta ocho mensajes anteriores de la conversación abierta se envían a OpenAI cuando la IA está activa. La base publicada también se envía. No se envían otras conversaciones ni se incorporan automáticamente a la base. Las respuestas de IA pueden contener errores y deben verificarse con el plantel.

## Publicar la demostración en GitHub Pages

1. Crea un repositorio en GitHub y sube el contenido de esta carpeta, conservando la carpeta `docs`.
2. En el repositorio, abre **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. Selecciona `main` y `/docs`, y pulsa **Save**.
5. Espera a que GitHub muestre la dirección publicada.

GitHub Pages mostrará el chat de preguntas frecuentes. Para usar la IA hace falta alojar el servidor en un servicio que ejecute Node.js y adaptar la conexión del sitio a ese servidor. El servidor incluido está pensado únicamente para pruebas locales.

Guía oficial de publicación [GitHub Pages](https://docs.github.com/en/pages/quickstart).

## Perfiles y editor de prueba

Pulsa **Iniciar sesión**, escribe un apodo y entra como estudiante. Cada apodo tiene sus conversaciones en el almacenamiento de ese navegador. **Nuevo** inicia otra conversación y **Mis conversaciones** permite volver a una anterior.

Para preparar información, abre **Iniciar sesión** y elige **Entrar como editor de prueba**. Luego pulsa **Editar base**, modifica las entradas y descarga `context.json`. Reemplaza `docs/context.json` en el proyecto y vuelve a publicar los cambios. El servidor local leerá el archivo actualizado en la siguiente consulta.

Estos perfiles son una simulación. No hay contraseñas, cuentas verificadas ni control de acceso real. Cualquier persona con acceso al navegador puede usar los apodos y abrir el editor de prueba. La única base publicada es el archivo del proyecto. Editar desde la página solo descarga un archivo y no cambia el sitio para otras personas. Para un lanzamiento con usuarios reales se necesita incorporar un servicio de cuentas y una administración con acceso restringido.

Evita introducir datos personales. Los historiales de prueba quedan en el navegador y pueden perderse si se borran sus datos.

## Contenido inicial

La identificación del plantel como Ocosingo, Chiapas, se basa en la [ficha de trámite de gob.mx](https://www.gob.mx/public/tramites/detalleTramite.xhtml?homoclave=CONALEP-2023-3152-005-K). No se añadieron carreras, fechas, costos, horarios ni teléfonos sin confirmación vigente. El editor puede agregarlos cuando el plantel los confirme.
