/**
 * As paradas da jornada, na ordem em que aparecem na página.
 * Cada estação corresponde a um elemento do DOM com `data-trecho={id}`.
 * As posições estão em unidades do mundo 3D: o caminho segue para -Z.
 */
import { luguys, passosLuguys, projetos } from "@/conteudo/projetos";

export type Enquadre = "direita" | "esquerda" | "topo" | "centro";
export type Vetor = readonly [number, number, number];

export type TipoEstacao = "retrato" | "case" | "projeto" | "processo" | "habilidades" | "sobre" | "contato";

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
  /** Índice do passo do case. */
  passo?: number;
};

/** Tamanho das telas 3D (proporção 16:10). */
export const TELA = { largura: 32, altura: 20 } as const;
export const RETRATO = 26;

const CASE: Vetor = [-10, 6, -150];

const estacoesCase: Estacao[] = passosLuguys.map((p, k) => {
  // A câmera orbita o nó da Luguys de um passo para o outro.
  const a = -0.55 + k * 0.22;
  return {
    id: `${luguys.slug}-${p.id}`,
    tipo: "case",
    no: CASE,
    olhar: [Math.sin(a), 0.1 + (k % 2) * 0.06, Math.cos(a)],
    largura: TELA.largura,
    altura: TELA.altura,
    enquadre: "direita",
    slug: luguys.slug,
    passo: k,
  };
});

/** Tela 3D de um lado, card do outro. O case tem a tela à direita, então o 1º projeto começa à esquerda. */
export const ladoDaTela = (indice: number) => (indice % 2 === 0 ? "esquerda" : "direita");

const Z_PROJETOS = -290;

const estacoesProjetos: Estacao[] = projetos.map((p, i) => {
  const tela = ladoDaTela(i);
  const direita = tela === "direita";
  return {
    id: `projeto-${p.slug}`,
    tipo: "projeto",
    no: [direita ? 22 : -22, direita ? -6 : 6, Z_PROJETOS - i * 110],
    olhar: [direita ? -0.28 : 0.28, 0.06, 1],
    largura: TELA.largura,
    altura: TELA.altura,
    enquadre: tela,
    slug: p.slug,
  };
});

const zFinalProjetos = Z_PROJETOS - (projetos.length - 1) * 110;

export const ESTACOES: readonly Estacao[] = [
  { id: "inicio", tipo: "retrato", no: [0, 0, 0], olhar: [0, 0, 1], largura: RETRATO, altura: RETRATO, enquadre: "direita" },
  ...estacoesCase,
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

/** Id da seção para onde o menu, o mapa e o modo prompt levam: #luguys (1º passo do case) e #<slug> do projeto. */
export function ancoraDe(estacao: Estacao): string {
  if (estacao.tipo === "case") return estacao.passo === 0 ? luguys.slug : estacao.id;
  if (estacao.tipo === "projeto") return estacao.slug!;
  return estacao.id;
}
