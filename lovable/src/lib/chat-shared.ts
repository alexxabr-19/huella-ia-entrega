export const VET_URL = "https://www.google.com/maps/search/?api=1&query=veterinario+cerca+de+m%C3%AD";

export const SUGGESTIONS = [
  { topic: "Cuidado dental", question: "¿Cómo cuido los dientes de mi perro o gato en casa?" },
  { topic: "Hidratación", question: "¿Cuánta agua debería tomar mi gato al día?" },
  { topic: "Actividad física", question: "¿Cuánto ejercicio necesita mi perro cada día?" },
  { topic: "Higiene del arenero", question: "¿Cada cuánto debo limpiar el arenero de mi gato?" },
] as const;

export type PendingError = "not_configured" | "provider" | "invalid" | "not_found" | "save" | "generic";

export const ERROR_TEXT: Record<PendingError, string> = {
  not_configured:
    "El asistente todavía no está conectado a su modelo de inteligencia artificial, así que no puede responder. Tu pregunta no se envió ni se guardó.",
  provider: "No pudimos obtener una respuesta en este momento. Tu pregunta no se guardó; inténtalo de nuevo.",
  invalid:
    "Recibimos una respuesta que no pudimos verificar, así que preferimos no mostrarla. Inténtalo de nuevo.",
  not_found: "No encontramos esta conversación. Empieza una nueva para continuar.",
  save: "No pudimos guardar la conversación. Inténtalo de nuevo.",
  generic: "Algo salió mal al enviar tu pregunta. Revisa tu conexión e inténtalo de nuevo.",
};
