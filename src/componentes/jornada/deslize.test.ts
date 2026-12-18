import { describe, expect, it } from "vitest";
import { deslocamento } from "./deslize";

describe("deslocamento do card", () => {
  it("entra pela direita, para no lugar e sai pela esquerda", () => {
    expect(deslocamento(0)).toBe(1);
    expect(deslocamento(0.1)).toBeGreaterThan(0);
    expect(deslocamento(0.2)).toBe(0);
    expect(deslocamento(0.5)).toBe(0);
    expect(deslocamento(0.8)).toBe(0);
    expect(deslocamento(0.9)).toBeLessThan(0);
    expect(deslocamento(1)).toBeCloseTo(-1);
  });

  it("fica fora da tela antes e depois do passo", () => {
    expect(deslocamento(-1)).toBe(1);
    expect(deslocamento(2)).toBeCloseTo(-1);
  });

  it("anda sempre para a esquerda, sem saltos", () => {
    let anterior = deslocamento(0);
    for (let p = 0; p <= 1; p += 0.001) {
      const x = deslocamento(p);
      expect(x).toBeLessThanOrEqual(anterior + 1e-9);
      expect(anterior - x).toBeLessThan(0.02);
      anterior = x;
    }
  });
});
