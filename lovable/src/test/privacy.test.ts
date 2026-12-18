import { describe, expect, it } from "vitest";

import { redactPersonalData } from "@/lib/privacy";

describe("redactPersonalData", () => {
  it("hides emails, phones, addresses and names before a question is sent", () => {
    const { text, count } = redactPersonalData(
      "Hola, me llamo Laura Gómez, mi correo es laura.gomez@mail.com, mi celular 300 123 4567 y vivo en Calle 45 # 12-30. ¿Cuánta agua toma mi gato?",
    );
    expect(text).not.toContain("Laura");
    expect(text).not.toContain("laura.gomez@mail.com");
    expect(text).not.toContain("300 123 4567");
    expect(text).not.toContain("12-30");
    expect(text).toContain("¿Cuánta agua toma mi gato?");
    expect(count).toBe(4);
  });

  it("leaves pet care details untouched", () => {
    const question = "Mi perro Max pesa 12 kg y tiene 3 años, ¿cuánto ejercicio necesita?";
    expect(redactPersonalData(question)).toEqual({ text: question, count: 0 });
  });
});
