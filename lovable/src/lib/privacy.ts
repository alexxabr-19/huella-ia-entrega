// Hides personal data before a question leaves the device and again on the server.
export interface RedactionResult {
  text: string;
  count: number;
}

const NAME = "[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){0,3}";

const RULES: Array<{ pattern: RegExp; replace: (match: string, ...groups: string[]) => string }> = [
  { pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, replace: () => "[correo oculto]" },
  { pattern: /\bhttps?:\/\/\S+/gi, replace: () => "[enlace oculto]" },
  {
    pattern:
      /\b(?:calle|carrera|cra|cll|kr|avenida|av|diagonal|transversal)\.?\s*\d+\s*[a-z]?(?:\s*(?:#|no\.?|n°)\s*\d+\s*[a-z]?(?:\s*-\s*\d+)?)?/gi,
    replace: () => "[dirección oculta]",
  },
  {
    pattern: new RegExp(`\\b([Mm]e llamo|[Mm]i nombre es|[Ss]oy)\\s+${NAME}`, "g"),
    replace: (_match, prefix) => `${prefix ?? ""} [nombre oculto]`,
  },
  // Phones, ID documents, cards: any run of 7 or more digits, with or without separators.
  { pattern: /\+?\d(?:[\s().-]?\d){6,}/g, replace: () => "[número oculto]" },
];

export function redactPersonalData(input: string): RedactionResult {
  let count = 0;
  let text = input;
  for (const rule of RULES) {
    text = text.replace(rule.pattern, (match: string, ...groups: string[]) => {
      count += 1;
      return rule.replace(match, ...groups);
    });
  }
  return { text, count };
}
