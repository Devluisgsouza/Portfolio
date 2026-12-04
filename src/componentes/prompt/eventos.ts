/** Eventos globais simples entre ilhas cliente (sem estado global). */
export const EVENTO_ABRIR_PROMPT = "portfolio:prompt";
export const EVENTO_ABRIR_PROJETO = "portfolio:abrir-projeto";
export const EVENTO_SUDO = "portfolio:sudo";
export const EVENTO_HABILIDADE = "portfolio:habilidade";

export function abrirPrompt() {
  window.dispatchEvent(new Event(EVENTO_ABRIR_PROMPT));
}

/** Abre o painel "Detalhes" de um projeto (sem rolar). */
export function abrirProjeto(slug: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENTO_ABRIR_PROJETO, { detail: slug }));
}

/** Avisa a jornada qual área de habilidade está escolhida. */
export function focarHabilidade(indice: number) {
  window.dispatchEvent(new CustomEvent<number>(EVENTO_HABILIDADE, { detail: indice }));
}
