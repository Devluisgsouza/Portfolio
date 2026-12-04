/** Eventos globais simples entre ilhas cliente (sem estado global). */
export const EVENTO_ABRIR_PROMPT = "portfolio:prompt";
export const EVENTO_ABRIR_PROJETO = "portfolio:abrir-projeto";
export const EVENTO_SUDO = "portfolio:sudo";

export function abrirPrompt() {
  window.dispatchEvent(new Event(EVENTO_ABRIR_PROMPT));
}

export function abrirProjeto(slug: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENTO_ABRIR_PROJETO, { detail: slug }));
}
