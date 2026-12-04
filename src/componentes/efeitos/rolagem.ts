import type Lenis from "lenis";

/** Instância única da rolagem suave, quando ativa. */
let lenis: Lenis | null = null;

export function registrarLenis(instancia: Lenis | null) {
  lenis = instancia;
}

export function pausarRolagem(pausar: boolean) {
  if (!lenis) return;
  if (pausar) lenis.stop();
  else lenis.start();
}

/** Rola até a seção com o id dado e leva o foco para ela (teclado e leitor de tela). */
export function rolarPara(id: string) {
  const alvo = document.getElementById(id);
  if (!alvo) return;
  if (lenis) lenis.scrollTo(alvo, { offset: -72 });
  else alvo.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  if (!alvo.hasAttribute("tabindex")) alvo.setAttribute("tabindex", "-1");
  alvo.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}
