import { describe, expect, it } from "vitest";
import { categorias } from "@/conteudo/habilidades";
import { ESTACOES, indiceDe } from "./estacoes";
import { escolherNivel, mediana, type Condicoes } from "./nivel";
import { TAMANHOS, centrosAglomerados, gerarRede, pontosDoCaminho, sorteador } from "./rede";

const noHabilidades = ESTACOES[indiceDe("habilidades")]!.no;
const aglomerados = centrosAglomerados(noHabilidades, categorias.length).map((centro, k) => ({
  centro,
  itens: categorias[k]!.itens.length,
}));

describe("rede", () => {
  it("é sempre a mesma para a mesma semente", () => {
    const a = gerarRede(ESTACOES, "leve", aglomerados, 3);
    const b = gerarRede(ESTACOES, "leve", aglomerados, 3);
    expect(Array.from(a.posicoes.slice(0, 60))).toEqual(Array.from(b.posicoes.slice(0, 60)));
    expect(Array.from(a.sinapses)).toEqual(Array.from(b.sinapses));
    expect(sorteador(1)()).toBe(sorteador(1)());
  });

  for (const nivel of ["completo", "leve"] as const) {
    it(`respeita o tamanho do nível ${nivel}`, () => {
      const r = gerarRede(ESTACOES, nivel, aglomerados);
      const tam = TAMANHOS[nivel];
      expect(r.brilho.length).toBe(tam.neuronios);
      const m = r.sinapses.length / 2;
      expect(m).toBeLessThanOrEqual(tam.sinapses);
      expect(m).toBeGreaterThan(tam.sinapses * 0.8);
      expect(r.caminho.length).toBe(m);
    });
  }

  it("liga só neurônios que existem, sem ligar um neurônio a ele mesmo", () => {
    const r = gerarRede(ESTACOES, "leve", aglomerados);
    const n = r.brilho.length;
    for (let k = 0; k < r.sinapses.length; k += 2) {
      expect(r.sinapses[k]!).toBeLessThan(n);
      expect(r.sinapses[k + 1]!).toBeLessThan(n);
      expect(r.sinapses[k]).not.toBe(r.sinapses[k + 1]);
    }
    expect(r.posicoes.every(Number.isFinite)).toBe(true);
  });

  it("tem um aglomerado por área de habilidade", () => {
    const r = gerarRede(ESTACOES, "completo", aglomerados);
    const grupos = new Set(Array.from(r.grupo).filter((g) => g >= 0));
    expect(grupos.size).toBe(categorias.length);
  });

  it("o caminho junta as estações que dividem o mesmo nó (passos da Luguys)", () => {
    const pontos = pontosDoCaminho(ESTACOES);
    expect(pontos.length).toBe(ESTACOES.length - 1 - 4);
    expect(pontos[1]!.t).toBeCloseTo((1.5 + 5.5) / 2);
  });
});

describe("nível", () => {
  const base: Condicoes = { reduzirMovimento: false, economiaDeDados: false, temWebGL: true, ponteiroFino: true, larguraTela: 1440 };

  it("escolhe pelo aparelho e pelas preferências", () => {
    expect(escolherNivel(base)).toBe("completo");
    expect(escolherNivel({ ...base, ponteiroFino: false })).toBe("leve");
    expect(escolherNivel({ ...base, larguraTela: 800 })).toBe("leve");
    expect(escolherNivel({ ...base, reduzirMovimento: true })).toBe("sem-3d");
    expect(escolherNivel({ ...base, economiaDeDados: true })).toBe("sem-3d");
    expect(escolherNivel({ ...base, temWebGL: false })).toBe("sem-3d");
  });

  it("calcula a mediana dos quadros", () => {
    expect(mediana([])).toBe(0);
    expect(mediana([30, 10, 20])).toBe(20);
    expect(mediana([10, 20, 30, 40])).toBe(25);
  });
});
