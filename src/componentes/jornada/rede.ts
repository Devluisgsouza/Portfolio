/**
 * Geração da rede neural da jornada: só números (testável), sem WebGL.
 * Neurônios se espalham em volta de uma "espinha" que passa por todas as estações,
 * mais densos perto delas. Sinapses ligam vizinhos próximos. A espinha é o caminho
 * percorrido: suas sinapses acendem conforme o visitante avança.
 * Semente fixa: a rede é sempre a mesma, em toda visita.
 */
import { CatmullRomCurve3, Vector3 } from "three";
import type { Estacao, Vetor } from "./estacoes";

export type Nivel = "completo" | "leve";

export const TAMANHOS: Record<Nivel, { neuronios: number; sinapses: number; espinha: number }> = {
  completo: { neuronios: 6000, sinapses: 9000, espinha: 320 },
  leve: { neuronios: 1500, sinapses: 2000, espinha: 140 },
};

export type Rede = {
  /** x, y, z por neurônio. */
  posicoes: Float32Array;
  /** 0..1: quanto o neurônio brilha. */
  brilho: Float32Array;
  /** Progresso global (t) do trecho do caminho mais próximo. */
  progresso: Float32Array;
  /** Aglomerado de habilidades (0..n-1) ou -1. */
  grupo: Float32Array;
  /** Pares de índices de neurônios. */
  sinapses: Uint32Array;
  /** 1 se a sinapse faz parte do caminho (espinha). */
  caminho: Uint8Array;
};

/** Gerador pseudoaleatório pequeno e determinístico (mulberry32). */
export function sorteador(semente: number) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Pontos únicos do caminho (estações repetidas, como os passos do Vitto, viram um só) com seu t médio. */
export function pontosDoCaminho(estacoes: readonly Estacao[]) {
  const pontos: { no: Vetor; soma: number; qtd: number }[] = [];
  estacoes.forEach((e, i) => {
    if (e.tipo === "contato") return;
    const ultimo = pontos.at(-1);
    if (ultimo && ultimo.no.every((v, k) => v === e.no[k])) {
      ultimo.soma += i + 0.5;
      ultimo.qtd++;
    } else {
      pontos.push({ no: e.no, soma: i + 0.5, qtd: 1 });
    }
  });
  return pontos.map((p) => ({ no: p.no, t: p.soma / p.qtd }));
}

/** Centros dos aglomerados de habilidades, num anel em volta do nó da estação. */
export function centrosAglomerados(no: Vetor, quantidade: number, raio = 20): Vetor[] {
  return Array.from({ length: quantidade }, (_, k) => {
    const a = (k / quantidade) * Math.PI * 2 + Math.PI / 2;
    return [no[0] + Math.cos(a) * raio, no[1] + Math.sin(a) * raio * 0.8, no[2] + Math.sin(a * 2) * 4] as const;
  });
}

export function gerarRede(
  estacoes: readonly Estacao[],
  nivel: Nivel,
  aglomerados: { centro: Vetor; itens: number }[],
  semente = 7,
): Rede {
  const tam = TAMANHOS[nivel];
  const sortear = sorteador(semente);
  const gauss = () => {
    // Box-Muller: distribuição normal para nuvens mais naturais.
    const u = Math.max(sortear(), 1e-9);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * sortear());
  };

  const caminho = pontosDoCaminho(estacoes);
  const curva = new CatmullRomCurve3(caminho.map((p) => new Vector3(...p.no)), false, "centripetal");
  const segmentos = caminho.length - 1;
  const tEm = (s: number) => {
    const k = Math.min(Math.floor(s), segmentos - 1);
    return caminho[k]!.t + (caminho[k + 1]!.t - caminho[k]!.t) * (s - k);
  };
  const tHabilidades = estacoes.findIndex((e) => e.tipo === "habilidades") + 0.5;

  const n = tam.neuronios;
  const posicoes = new Float32Array(n * 3);
  const brilho = new Float32Array(n);
  const progresso = new Float32Array(n);
  const grupo = new Float32Array(n).fill(-1);
  const ponto = new Vector3();
  let i = 0;

  const colocar = (x: number, y: number, z: number, b: number, t: number, g = -1) => {
    posicoes[i * 3] = x;
    posicoes[i * 3 + 1] = y;
    posicoes[i * 3 + 2] = z;
    brilho[i] = b;
    progresso[i] = t;
    grupo[i] = g;
    i++;
  };

  // 1. Espinha: o caminho em si, com um leve tremor.
  for (let j = 0; j < tam.espinha; j++) {
    const s = (j / (tam.espinha - 1)) * segmentos;
    curva.getPoint(s / segmentos, ponto);
    colocar(ponto.x + gauss() * 0.6, ponto.y + gauss() * 0.6, ponto.z + gauss() * 0.6, 0.55 + sortear() * 0.45, tEm(s));
  }
  const fimEspinha = i;

  // 2. Aglomerados de habilidades: um por área, com mais neurônios quanto mais tecnologias.
  const totalItens = aglomerados.reduce((s, a) => s + a.itens, 0) || 1;
  const orcamentoAglomerados = Math.round(n * 0.08);
  aglomerados.forEach((a, g) => {
    const qtd = Math.round((orcamentoAglomerados * a.itens) / totalItens);
    for (let k = 0; k < qtd && i < n; k++) {
      colocar(a.centro[0] + gauss() * 3.2, a.centro[1] + gauss() * 3.2, a.centro[2] + gauss() * 3.2, 0.45 + sortear() * 0.55, tHabilidades, g);
    }
  });

  // 3. Nuvem: o resto, em volta do caminho, mais densa perto das estações.
  while (i < n) {
    const pertoDeEstacao = sortear() < 0.4;
    const s = pertoDeEstacao
      ? Math.min(Math.max(Math.round(sortear() * segmentos) + gauss() * 0.12, 0), segmentos)
      : sortear() * segmentos;
    curva.getPoint(s / segmentos, ponto);
    const raio = pertoDeEstacao ? 16 : 30;
    const b = sortear();
    colocar(ponto.x + gauss() * raio, ponto.y + gauss() * raio * 0.7, ponto.z + gauss() * raio, b * b * 0.8 + (sortear() < 0.05 ? 0.4 : 0), tEm(s));
  }

  // Sinapses: primeiro a espinha (encadeada), depois vizinhos próximos (grade espacial).
  const pares: number[] = [];
  const naEspinha: number[] = [];
  for (let j = 0; j + 1 < fimEspinha; j++) {
    pares.push(j, j + 1);
    naEspinha.push(1);
  }

  // Rede mais esparsa (leve) procura vizinhos mais longe.
  const CELULA = nivel === "completo" ? 11 : 20;
  const chave = (x: number, y: number, z: number) => `${Math.floor(x / CELULA)},${Math.floor(y / CELULA)},${Math.floor(z / CELULA)}`;
  const grade = new Map<string, number[]>();
  for (let k = 0; k < n; k++) {
    const c = chave(posicoes[k * 3]!, posicoes[k * 3 + 1]!, posicoes[k * 3 + 2]!);
    const lista = grade.get(c);
    if (lista) lista.push(k);
    else grade.set(c, [k]);
  }
  const ligados = new Set<number>();
  const id = (a: number, b: number) => (a < b ? a * n + b : b * n + a);
  for (let j = 0; j + 1 < fimEspinha; j++) ligados.add(id(j, j + 1));

  // Visita os neurônios numa ordem embaralhada (determinística) para espalhar as ligações.
  const ordem = Array.from({ length: n }, (_, k) => k);
  for (let k = n - 1; k > 0; k--) {
    const r = Math.floor(sortear() * (k + 1));
    [ordem[k], ordem[r]] = [ordem[r]!, ordem[k]!];
  }
  const limite = tam.sinapses;
  for (let passo = 0; passo < 3 && pares.length / 2 < limite; passo++) {
    for (const a of ordem) {
      if (pares.length / 2 >= limite) break;
      const ax = posicoes[a * 3]!;
      const ay = posicoes[a * 3 + 1]!;
      const az = posicoes[a * 3 + 2]!;
      const cx = Math.floor(ax / CELULA);
      const cy = Math.floor(ay / CELULA);
      const cz = Math.floor(az / CELULA);
      let melhor = -1;
      let melhorD = CELULA * CELULA;
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++)
          for (let dz = -1; dz <= 1; dz++) {
            const lista = grade.get(`${cx + dx},${cy + dy},${cz + dz}`);
            if (!lista) continue;
            for (const b of lista) {
              if (b === a || ligados.has(id(a, b))) continue;
              const ex = posicoes[b * 3]! - ax;
              const ey = posicoes[b * 3 + 1]! - ay;
              const ez = posicoes[b * 3 + 2]! - az;
              const d = ex * ex + ey * ey + ez * ez;
              if (d < melhorD) {
                melhorD = d;
                melhor = b;
              }
            }
          }
      if (melhor >= 0) {
        ligados.add(id(a, melhor));
        pares.push(a, melhor);
        naEspinha.push(0);
      }
    }
  }

  return {
    posicoes,
    brilho,
    progresso,
    grupo,
    sinapses: Uint32Array.from(pares),
    caminho: Uint8Array.from(naEspinha),
  };
}
