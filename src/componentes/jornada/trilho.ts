/**
 * O trilho da câmera: matemática pura (testada), sem WebGL.
 * `t` é o progresso global: índice da estação + progresso dentro do trecho (0..1).
 * Cada estação tem sua pose em t = i + 0,5; entre duas poses a câmera viaja e,
 * perto delas, assenta (fica parada) para o texto ser lido com calma.
 */
import { Vector3 } from "three";
import type { Estacao } from "./estacoes";

export const FOV = 40;
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);
const CIMA = new Vector3(0, 1, 0);

/** Fração 0..1 entre duas poses → fração da viagem, parada nas pontas. */
export function assentar(u: number, parada = 0.25): number {
  const x = Math.min(Math.max((u - parada) / (1 - 2 * parada), 0), 1);
  // smootherstep: velocidade e aceleração zero nas pontas.
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export type Pose = { posicao: Vector3; alvo: Vector3 };

/** Distância e deslocamento para o objeto da estação caber no lugar combinado da tela. */
export function enquadrar(e: Estacao, aspecto: number): Pose {
  const no = new Vector3(...e.no);
  const dir = new Vector3(...e.olhar).normalize();
  const larga = aspecto >= 1;
  const lugar = e.enquadre === "centro" ? "centro" : larga ? e.enquadre : "topo-estreito";

  // Fração da largura e da altura visíveis que o objeto pode ocupar.
  const limites = {
    direita: [0.4, 0.62],
    esquerda: [0.4, 0.62],
    topo: [0.8, 0.3],
    centro: [0.95, 0.9],
    "topo-estreito": [0.9, 0.42],
  } as const;
  // As telas com print ficam menores: precisam de folga para a perspectiva e a inclinação do mouse
  // não empurrarem a borda para fora da janela (o teste confere em várias proporções).
  const tela = e.tipo === "case" || e.tipo === "projeto";
  const folga = tela ? 0.87 : 1;
  const [fl, fa] = limites[lugar].map((f) => f * folga) as [number, number];
  const distancia = Math.max(e.largura / (fl * 2 * TAN * aspecto), e.altura / (fa * 2 * TAN));

  const posicao = no.clone().addScaledVector(dir, distancia);
  const frente = dir.clone().negate();
  const direita = new Vector3().crossVectors(frente, CIMA).normalize();
  const cima = new Vector3().crossVectors(direita, frente).normalize();

  // Para o objeto aparecer num lado, a câmera mira o lado oposto.
  const meiaAltura = distancia * TAN;
  const meiaLargura = meiaAltura * aspecto;
  const alvo = no.clone();
  const lado = tela ? 0.48 : 0.5;
  if (lugar === "direita") alvo.addScaledVector(direita, -lado * meiaLargura);
  if (lugar === "esquerda") alvo.addScaledVector(direita, lado * meiaLargura);
  if (lugar === "topo" || lugar === "topo-estreito") alvo.addScaledVector(cima, -0.48 * meiaAltura);
  return { posicao, alvo };
}

/** Poses de todas as estações para um aspecto de tela (recalcular no resize). */
export function poses(estacoes: readonly Estacao[], aspecto: number): Pose[] {
  return estacoes.map((e) => enquadrar(e, aspecto));
}

/** Pose da câmera no progresso global t. */
export function poseNoProgresso(lista: readonly Pose[], t: number, saida?: Pose): Pose {
  const r = saida ?? { posicao: new Vector3(), alvo: new Vector3() };
  const n = lista.length;
  const s = Math.min(Math.max(t - 0.5, 0), n - 1);
  const k = Math.min(Math.floor(s), n - 2);
  if (n === 1 || k < 0) {
    r.posicao.copy(lista[0]!.posicao);
    r.alvo.copy(lista[0]!.alvo);
    return r;
  }
  const a = lista[k]!;
  const b = lista[k + 1]!;
  const e = assentar(s - k);
  r.posicao.lerpVectors(a.posicao, b.posicao, e);
  r.alvo.lerpVectors(a.alvo, b.alvo, e);
  // Um arco suave no meio do voo, para não atravessar as telas em linha reta.
  const arco = Math.sin(Math.PI * e) * a.posicao.distanceTo(b.posicao) * 0.08;
  r.posicao.y += arco;
  return r;
}

/**
 * Progresso local de um elemento: 0 quando o topo cruza o centro da tela,
 * 1 quando a base cruza. Recebe medidas já lidas do DOM.
 */
export function progressoLocal(topo: number, altura: number, centro: number): number {
  if (altura <= 0) return 0;
  return Math.min(Math.max((centro - topo) / altura, 0), 1);
}

/** Faixa do trecho em que as etapas do processo acendem (ver `etapaDoProgresso`). */
const MIOLO = { de: 0.15, ate: 0.85 } as const;

/**
 * Leva o miolo medido no DOM (frações `de`..`ate` do trecho) para a faixa em que a cena espera
 * encontrá-lo, esticando o antes e o depois. Contínua: 0 continua 0 e 1 continua 1.
 */
export function ajustarMiolo(local: number, de: number, ate: number): number {
  if (!(de > 0 && ate > de && ate < 1)) return local;
  if (local <= de) return (local / de) * MIOLO.de;
  if (local >= ate) return MIOLO.ate + ((local - ate) / (1 - ate)) * (1 - MIOLO.ate);
  return MIOLO.de + ((local - de) / (ate - de)) * (MIOLO.ate - MIOLO.de);
}

export type TrechoMedido = {
  indice: number;
  topo: number;
  altura: number;
  /** Onde fica o miolo do trecho, em frações da altura dele. */
  miolo?: { de: number; ate: number };
};

/**
 * Progresso global a partir dos trechos medidos (em ordem de estação).
 * Vale o último trecho cujo topo já passou do centro da tela: assim t é contínuo.
 */
export function progressoGlobal(trechos: readonly TrechoMedido[], centro: number): number {
  let atual: (typeof trechos)[number] | undefined;
  for (const tr of trechos) {
    if (tr.topo <= centro && (!atual || tr.indice > atual.indice)) atual = tr;
  }
  if (!atual) return 0;
  const local = progressoLocal(atual.topo, atual.altura, centro);
  return atual.indice + (atual.miolo ? ajustarMiolo(local, atual.miolo.de, atual.miolo.ate) : local);
}


export { etapaDoProgresso } from "./etapas";
