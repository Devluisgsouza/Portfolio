import { Object3D, PerspectiveCamera, Vector3 } from "three";
import { describe, expect, it } from "vitest";
import { projetos } from "@/conteudo/projetos";
import { ESTACOES, TELA, ancoraDe, indiceDe } from "./estacoes";
import { INCLINACAO, opacidadeDaTela } from "./telas";
import { FOV, assentar, enquadrar, poseNoProgresso, poses, ajustarMiolo, progressoGlobal, progressoLocal } from "./trilho";

/** Onde o nó da estação aparece na tela (NDC: -1..1). */
function ndc(aspecto: number, i: number) {
  const e = ESTACOES[i]!;
  const p = enquadrar(e, aspecto);
  const cam = new PerspectiveCamera(FOV, aspecto, 0.1, 5000);
  cam.position.copy(p.posicao);
  cam.lookAt(p.alvo);
  cam.updateMatrixWorld();
  return new Vector3(...e.no).project(cam);
}

describe("estações", () => {
  it("têm ids únicos e seguem a ordem da página", () => {
    const ids = ESTACOES.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids[0]).toBe("inicio");
    expect(ids.at(-1)).toBe("contato");
    expect(ids.filter((id) => id.startsWith("luguys-"))).toHaveLength(5);
    expect(ids.filter((id) => id.startsWith("projeto-"))).toEqual(projetos.map((p) => `projeto-${p.slug}`));
  });

  it("acham o índice pelo id e a âncora da seção", () => {
    expect(indiceDe("inicio")).toBe(0);
    expect(indiceDe("nao-existe")).toBe(-1);
    expect(ancoraDe(ESTACOES[1]!)).toBe("luguys");
    expect(ancoraDe(ESTACOES[2]!)).toBe("luguys-modelos");
    expect(ancoraDe(ESTACOES[indiceDe("projeto-vitto")]!)).toBe("vitto");
  });
});

describe("assentar", () => {
  it("fica parado nas pontas e anda no meio", () => {
    expect(assentar(0)).toBe(0);
    expect(assentar(0.2)).toBe(0);
    expect(assentar(0.8)).toBe(1);
    expect(assentar(1)).toBe(1);
    expect(assentar(0.5)).toBeCloseTo(0.5);
  });
});

describe("enquadrar", () => {
  it("põe o objeto do lado combinado na tela larga", () => {
    const lado = (id: string) => ndc(16 / 9, indiceDe(id));
    expect(lado("inicio").x).toBeGreaterThan(0.3);
    expect(lado("luguys-problema").x).toBeGreaterThan(0.3);
    expect(lado("projeto-vitto").x).toBeLessThan(-0.3);
    expect(lado("processo").y).toBeGreaterThan(0.3);
  });

  it("na tela estreita põe o objeto na metade de cima", () => {
    for (const id of ["inicio", "projeto-vitto", "sobre"]) {
      const p = ndc(390 / 844, indiceDe(id));
      expect(Math.abs(p.x)).toBeLessThan(0.05);
      expect(p.y).toBeGreaterThan(0.3);
    }
  });
});

describe("telas com print", () => {
  /** Maior distância de um canto da tela 3D ao centro da janela (1 = borda), no pior lado do mouse. */
  const alcance = (id: string, aspecto: number, t: number) => {
    const e = ESTACOES[indiceDe(id)]!;
    const p = poseNoProgresso(poses(ESTACOES, aspecto), indiceDe(id) + 0.5 + t);
    const cam = new PerspectiveCamera(FOV, aspecto, 0.1, 5000);
    cam.position.copy(p.posicao);
    cam.lookAt(p.alvo);
    cam.updateMatrixWorld();
    let maior = 0;
    for (const mouse of aspecto > 1 ? [-1, 0, 1] : [0]) {
      const o = new Object3D();
      o.position.set(...e.no);
      o.lookAt(cam.position);
      o.rotateY(mouse * INCLINACAO.y);
      o.updateMatrixWorld();
      for (const x of [-0.5, 0.5])
        for (const y of [-0.5, 0.5]) {
          const c = new Vector3(x * TELA.largura, y * TELA.altura, 0).applyMatrix4(o.matrixWorld).project(cam);
          maior = Math.max(maior, Math.abs(c.x), Math.abs(c.y));
        }
    }
    return maior;
  };
  const ids = ESTACOES.filter((e) => e.tipo === "case" || e.tipo === "projeto").map((e) => e.id);

  it.each([390 / 844, 768 / 1024, 1280 / 720, 1440 / 900, 1920 / 950, 2560 / 1200])("cabem na janela com folga (proporção %f)", (aspecto) => {
    for (const id of ids) expect(alcance(id, aspecto, 0), id).toBeLessThan(0.95);
  });

  it.each([390 / 844, 1280 / 720, 1920 / 950])("não saem pela lateral enquanto aparecem (proporção %f)", (aspecto) => {
    for (const id of ["luguys-problema", "luguys-demonstracoes", "projeto-vitto"]) {
      for (let t = -0.5; t <= 0.5; t += 0.01) {
        if (opacidadeDaTela(Math.abs(t)) > 0.15) expect(alcance(id, aspecto, t), `${id} ${t}`).toBeLessThan(1);
      }
    }
  });
});

describe("pose no progresso", () => {
  const lista = poses(ESTACOES, 16 / 9);

  it("alcança cada estação no meio do trecho", () => {
    lista.forEach((p, i) => {
      const r = poseNoProgresso(lista, i + 0.5);
      expect(r.posicao.distanceTo(p.posicao)).toBeLessThan(1e-6);
    });
  });

  it("é contínua: sem saltos ao longo do caminho", () => {
    let anterior = poseNoProgresso(lista, 0).posicao.clone();
    let maior = 0;
    for (let t = 0; t <= ESTACOES.length; t += 0.001) {
      const p = poseNoProgresso(lista, t).posicao;
      maior = Math.max(maior, p.distanceTo(anterior));
      anterior = p.clone();
    }
    expect(maior).toBeLessThan(15);
  });

  it("desacelera nas paradas", () => {
    const i = indiceDe("projeto-vitto");
    const vel = (t: number) => poseNoProgresso(lista, t + 0.01).posicao.distanceTo(poseNoProgresso(lista, t).posicao);
    expect(vel(i + 0.5)).toBeLessThan(1e-6);
    expect(vel(i + 1)).toBeGreaterThan(vel(i + 0.6) + 0.1);
  });
});

describe("progresso", () => {
  it("local vai de 0 a 1 quando o elemento cruza o centro", () => {
    expect(progressoLocal(500, 1000, 400)).toBe(0);
    expect(progressoLocal(-100, 1000, 400)).toBeCloseTo(0.5);
    expect(progressoLocal(-900, 1000, 400)).toBe(1);
  });

  it("global usa o último trecho que já passou do centro", () => {
    const trechos = [
      { indice: 0, topo: -800, altura: 900 },
      { indice: 1, topo: 100, altura: 900 },
      { indice: 2, topo: 1000, altura: 900 },
    ];
    expect(progressoGlobal(trechos, 450)).toBeCloseTo(1 + 350 / 900);
    expect(progressoGlobal([], 450)).toBe(0);
  });
});

describe("miolo do trecho", () => {
  it("leva o miolo para 0,15..0,85 sem mexer nas pontas", () => {
    expect(ajustarMiolo(0, 0.2, 0.9)).toBe(0);
    expect(ajustarMiolo(0.2, 0.2, 0.9)).toBeCloseTo(0.15);
    expect(ajustarMiolo(0.55, 0.2, 0.9)).toBeCloseTo(0.5);
    expect(ajustarMiolo(0.9, 0.2, 0.9)).toBeCloseTo(0.85);
    expect(ajustarMiolo(1, 0.2, 0.9)).toBeCloseTo(1);
  });

  it("ignora medida sem sentido", () => {
    expect(ajustarMiolo(0.4, 0, 0)).toBe(0.4);
    expect(ajustarMiolo(0.4, 0.5, 0.5)).toBe(0.4);
  });
});

describe("etapas do processo", () => {
  it("acendem de 0 a 5 ao longo do trecho", async () => {
    const { etapaDoProgresso } = await import("./trilho");
    expect(etapaDoProgresso(0)).toBe(0);
    expect(etapaDoProgresso(0.5)).toBeCloseTo(2.5);
    expect(etapaDoProgresso(1)).toBe(5);
    expect(etapaDoProgresso(-3)).toBe(0);
  });
});
