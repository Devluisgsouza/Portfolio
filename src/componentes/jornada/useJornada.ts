"use client";

import { useSyncExternalStore } from "react";

/** Observa uma classe no <html> (posta pela jornada). No servidor, falso. */
function useClasseHtml(classe: string) {
  return useSyncExternalStore(
    (avisar) => {
      const obs = new MutationObserver(avisar);
      obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => obs.disconnect();
    },
    () => document.documentElement.classList.contains(classe),
    () => false,
  );
}

/** O layout da jornada vale (o 3D é esperado ou já desenha). */
export function useJornada() {
  return useClasseHtml("jornada");
}

/** A cena 3D está desenhando (o retrato estático e as imagens de apoio saem). */
export function useJornadaAtiva() {
  return useClasseHtml("jornada-ativa");
}
