/**
 * As paradas da jornada, na ordem em que aparecem na página.
 * Cada estação corresponde a um elemento do DOM com `data-trecho={id}`.
 * As posições estão em unidades do mundo 3D: o caminho segue para -Z.
 */
import { passosVitto, projetos } from "@/conteudo/projetos";

export type Enquadre = "direita" | "esquerda" | "topo" | "centro";
export type Vetor = readonly [number, number, number];

export type TipoEstacao = "retrato" | "vitto" | "travessia" | "projeto" | "processo" | "habilidades" | "sobre" | "contato";

export type Estacao = {
  /** Igual ao `data-trecho` do elemento no DOM. */
  id: string;
  tipo: TipoEstacao;
  /** Centro do que a câmera enquadra. */
  no: Vetor;
  /** Direção, a partir do nó, de onde a câmera olha (não precisa estar normalizada). */
  olhar: Vetor;
  /** Tamanho do que é enquadrado, para calcular a distância da câmera. */
  largura: number;
  altura: number;
  /** Onde o objeto fica na tela larga. Em tela estreita, sempre na metade de cima (menos "centro"). */
  enquadre: Enquadre;
  /** Projeto mostrado nesta estação. */
  slug?: string;
  /** Índice do passo do Vitto. */
  passo?: number;
};

/** Tamanho das telas 3D (proporção 16:10). */
export const TELA = { largura: 32, altura: 20 } as const;
export const RETRATO = 26;

const VITTO: Vetor = [-10, 6, -150];

const estacoesVitto: Estacao[] = passosVitto.map((p, k) => {
  // A câmera orbita o Vitto de um passo para o outro.
  const a = -0.55 + k * 0.22;
  return {
    id: `vitto-${p.id}`,
    tipo: "vitto",
    no: VITTO,
    olhar: [Math.sin(a), 0.1 + (k % 2) * 0.06, Math.cos(a)],
    largura: TELA.largura,
    altura: TELA.altura,
    enquadre: "direita",
    slug: "vitto",
    passo: k,
  };
});

const estacoesProjetos: Estacao[] = projetos.map((p, i) => {
  const par = i % 2 === 0;
  return {
    id: `projeto-${p.slug}`,
    tipo: "projeto",
    no: [par ? 22 : -22, par ? -6 : 6, -380 - i * 110],
    olhar: [par ? -0.28 : 0.28, 0.06, 1],
    largura: TELA.largura,
    altura: TELA.altura,
    // Tela de um lado, texto do outro, alternando para dar ritmo.
    enquadre: par ? "direita" : "esquerda",
    slug: p.slug,
  };
});

const zFinalProjetos = -380 - (projetos.length - 1) * 110;

export const ESTACOES: readonly Estacao[] = [
  { id: "inicio", tipo: "retrato", no: [0, 0, 0], olhar: [0, 0, 1], largura: RETRATO, altura: RETRATO, enquadre: "direita" },
  ...estacoesVitto,
  { id: "travessia", tipo: "travessia", no: [6, -2, -270], olhar: [0.25, 0.08, 1], largura: 46, altura: 46, enquadre: "centro" },
  ...estacoesProjetos,
  { id: "processo", tipo: "processo", no: [0, 44, zFinalProjetos - 150], olhar: [0, 0.3, 1], largura: 72, altura: 12, enquadre: "topo" },
  { id: "habilidades", tipo: "habilidades", no: [30, 12, zFinalProjetos - 290], olhar: [-0.3, 0.15, 1], largura: 58, altura: 50, enquadre: "direita" },
  { id: "sobre", tipo: "sobre", no: [-22, 0, zFinalProjetos - 420], olhar: [0.2, 0, 1], largura: RETRATO, altura: RETRATO, enquadre: "esquerda" },
  // No fim, a rede inteira vista de lado, com o caminho percorrido aceso.
  { id: "contato", tipo: "contato", no: [0, 10, (zFinalProjetos - 420) / 2], olhar: [1, 0.55, 0.35], largura: 1000, altura: 260, enquadre: "centro" },
];

const indices = new Map(ESTACOES.map((e, i) => [e.id, i]));

/** Índice da estação pelo `data-trecho`, ou -1. */
export function indiceDe(id: string): number {
  return indices.get(id) ?? -1;
}

/** Id da seção para onde o modo prompt e o mapa levam (o primeiro passo do Vitto é a âncora #vitto). */
export function ancoraDe(estacao: Estacao): string {
  if (estacao.tipo === "vitto") return estacao.passo === 0 ? "vitto" : estacao.id;
  if (estacao.tipo === "travessia") return "projetos";
  return estacao.id;
}
