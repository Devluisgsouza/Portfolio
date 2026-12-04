/**
 * Quanto 3D este aparelho recebe.
 * - completo: desktop com mouse (rede cheia, brilho).
 * - leve: toque ou tela pequena (rede enxuta, sem brilho).
 * - sem-3d: reduzir movimento, economia de dados ou sem WebGL (páginas com imagens).
 */
export type NivelJornada = "completo" | "leve" | "sem-3d";

export type Condicoes = {
  reduzirMovimento: boolean;
  economiaDeDados: boolean;
  temWebGL: boolean;
  ponteiroFino: boolean;
  larguraTela: number;
};

export function escolherNivel(c: Condicoes): NivelJornada {
  if (c.reduzirMovimento || c.economiaDeDados || !c.temWebGL) return "sem-3d";
  if (!c.ponteiroFino || c.larguraTela < 900) return "leve";
  return "completo";
}

/** Lê as condições do navegador. Só no cliente. */
export function condicoesDoNavegador(): Condicoes {
  const conexao = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  let temWebGL = false;
  try {
    const c = document.createElement("canvas");
    temWebGL = Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    temWebGL = false;
  }
  return {
    reduzirMovimento: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    economiaDeDados: Boolean(conexao?.saveData),
    temWebGL,
    ponteiroFino: window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    larguraTela: window.innerWidth,
  };
}

/** Mediana dos intervalos entre quadros, em ms. */
export function mediana(valores: readonly number[]): number {
  if (valores.length === 0) return 0;
  const o = [...valores].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m]! : (o[m - 1]! + o[m]!) / 2;
}

/** Acima disso (menos de ~30 fps), a jornada desliga e o site segue com imagens. */
export const LIMITE_QUADRO_MS = 34;
