"use client";

import { useEffect } from "react";
import { useMovimentoReduzido } from "./preferencias";
import { registrarLenis, rolarPara } from "./rolagem";

/** Rolagem suave com Lenis. Desligada com "reduzir movimento". Links #âncora passam por ela. */
export function RolagemSuave() {
  const reduzido = useMovimentoReduzido();

  useEffect(() => {
    let destruir = () => {};
    let cancelado = false;
    if (!reduzido) {
      void import("lenis").then(({ default: Lenis }) => {
        if (cancelado) return;
        const lenis = new Lenis({ autoRaf: true, lerp: 0.11 });
        registrarLenis(lenis);
        destruir = () => {
          registrarLenis(null);
          lenis.destroy();
        };
      });
    }

    // Âncoras internas: rolagem + foco na seção, com ou sem Lenis.
    const aoClicar = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      const id = link?.getAttribute("href")?.slice(1);
      if (!id) return;
      e.preventDefault();
      rolarPara(id);
    };
    document.addEventListener("click", aoClicar);

    return () => {
      cancelado = true;
      document.removeEventListener("click", aoClicar);
      destruir();
    };
  }, [reduzido]);

  return null;
}
