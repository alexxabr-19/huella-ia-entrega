# Huella IA

**Entrega unificada de IA — Trayecto 2**  
18 de diciembre de 2026

Huella IA orienta sobre cuidados básicos de perros y gatos: cuidado dental, hidratación, actividad física e higiene del arenero. No diagnostica, receta ni reemplaza a un veterinario.

## Enlaces

- Chatbot publicado: https://huella-sabia-mascotas.lovable.app
- Repositorio de origen del código generado en Lovable: https://github.com/alexxabr-19/huella-sabia-mascotas

La evidencia está organizada como una copia limpia del proyecto. El repositorio público de entrega debe contener todos estos archivos; no requiere publicar el repositorio de origen sincronizado con Lovable.

## Contenido

| Carpeta | Evidencia |
|---|---|
| `maqueta/` | Prototipo HTML, CSS y JavaScript anterior a Lovable; flujo de interacción y registro de comentarios. |
| `lovable/` | Código exportado de la aplicación publicada, incluida la integración con OpenRouter. |
| `documentacion/` | Resumen de funciones, decisiones de uso responsable, comparación de modelos y pruebas. |

## Cómo revisar

1. Abra `maqueta/index.html` en el navegador para probar el prototipo sin IA real.
2. Entre a la página publicada para probar el chatbot conectado a OpenRouter.
3. Consulte [Resumen de funciones y decisiones](documentacion/RESUMEN.md).
4. Revise el código del backend en `lovable/src/lib/assistant.server.ts` y `lovable/src/lib/chat.functions.ts`.

## Seguridad y configuración

No se incluyen valores de claves de API, contraseñas ni archivos con secretos. La configuración local de Lovable fue reemplazada por `lovable/.env.example`, que contiene nombres de variables sin credenciales. La página publicada usa su configuración de backend y no necesita que el evaluador configure ninguna clave.

Para ejecutar una copia propia del código, es necesario configurar una instancia compatible de Supabase, sus migraciones, la autenticación anónima y las variables del entorno, además de guardar la clave de OpenRouter como secreto del servidor. No colocar claves en el HTML ni en variables con prefijo `VITE_` destinadas al navegador cuando sean credenciales privadas.

Se conserva el código exportado de Lovable sin cambiar su implementación desplegada. En esta copia, solo se ajustó la gestión del archivo de entorno y se añadieron las evidencias académicas.
