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

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Leva até a seção com o id dado e passa o foco para ela (teclado e leitor de tela).
 * Na jornada 3D é um voo: o trecho para no meio da tela, onde a câmera assenta,
 * e a duração cresce com a distância. Um trecho pode pedir outro ponto de pouso
 * com `data-pouso` (fração 0..1 do trecho no centro da tela), como o Processo,
 * que precisa chegar na primeira etapa e não no meio da fila. Em tela estreita,
 * `data-pouso-estreito` vence: a Luguys para no título, antes do primeiro card.
 */
export function rolarPara(id: string) {
  const alvo = document.getElementById(id);
  if (!alvo) return;
  const jornada = document.documentElement.classList.contains("jornada") && alvo.hasAttribute("data-trecho");
  const pouso = Number((window.innerWidth <= window.innerHeight ? alvo.dataset.pousoEstreito : undefined) ?? alvo.dataset.pouso ?? 0.5);
  const deslocamento = jornada ? alvo.offsetHeight * pouso - window.innerHeight / 2 : -72;
  const destino = Math.max(0, alvo.getBoundingClientRect().top + window.scrollY + deslocamento);

  if (lenis) {
    const distancia = Math.abs(destino - window.scrollY);
    lenis.scrollTo(destino, { duration: Math.min(Math.max(distancia / 2600, 0.9), 3.2), easing: easeInOutCubic });
  } else {
    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: destino, behavior: reduzido ? "auto" : "smooth" });
  }
  if (!alvo.hasAttribute("tabindex")) alvo.setAttribute("tabindex", "-1");
  alvo.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}
