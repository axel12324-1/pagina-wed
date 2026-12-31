# Asistente escolar de prueba · CONALEP 262 Ocosingo

Demostración independiente con preguntas frecuentes, perfiles simulados, editor de la base y conexión opcional a NVIDIA NIM. No es un sitio oficial del CONALEP.

## Probar sin IA

Con Node.js 18 o posterior, abre una terminal en esta carpeta y ejecuta `node server.mjs`. Abre http://127.0.0.1:8000 . También puedes abrir `conalep-262-demo.html` para probar las preguntas frecuentes sin instalar nada.

## Probar con NVIDIA

1. Abre [NVIDIA Build](https://build.nvidia.com/) y elige el modelo Nemotron 3 Nano 30B A3B.
2. Sigue las indicaciones del portal para obtener una clave de API. La disponibilidad y los límites dependen de tu cuenta.
3. En PowerShell, dentro de esta carpeta, ejecuta las siguientes líneas. Introduce tu clave cuando se solicite.

```powershell
$env:NVIDIA_API_KEY = Read-Host "Clave de API de NVIDIA"
node server.mjs
```

4. Abre http://127.0.0.1:8000 . El encabezado indicará «IA configurada». Envía una pregunta para comprobar la conexión real.

El modelo predeterminado es `nvidia/nemotron-3-nano-30b-a3b`. Se puede elegir otro modelo compatible mediante `NVIDIA_MODEL`. Las consultas y hasta ocho mensajes previos del chat abierto se envían a NVIDIA junto con la base publicada. Las respuestas pueden contener errores.

Guía de la API [NVIDIA NIM](https://docs.api.nvidia.com/nim/reference/nvidia-nemotron-3-nano-30b-a3b-infer).

## Base y perfiles

Los perfiles por apodo son simulaciones locales del navegador. No hay cuentas verificadas ni control de acceso real. El editor de prueba permite descargar una nueva versión de `docs/context.json`. Reemplaza ese archivo en el proyecto para publicar los cambios.

La base inicial usa información general del [trámite oficial del plantel](https://www.gob.mx/public/tramites/detalleTramite.xhtml?homoclave=CONALEP-2023-3152-005-K). Confirma fechas, carreras, costos y contactos con el plantel antes de agregarlos.

## GitHub

GitHub Pages puede mostrar la versión de preguntas frecuentes. El servidor incluido está preparado para pruebas locales. Una publicación con IA necesita alojamiento para el servidor y cuentas reales si se requiere acceso individual.

Evita introducir datos personales en los chats de prueba.
