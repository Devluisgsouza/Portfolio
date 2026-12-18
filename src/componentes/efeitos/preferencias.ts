"use client";

import { useSyncExternalStore } from "react";

function midia(consulta: string) {
  return {
    assinar: (avisar: () => void) => {
      const m = window.matchMedia(consulta);
      m.addEventListener("change", avisar);
      return () => m.removeEventListener("change", avisar);
    },
    ler: () => window.matchMedia(consulta).matches,
  };
}

const ponteiroFino = midia("(hover: hover) and (pointer: fine)");
const reduzir = midia("(prefers-reduced-motion: reduce)");
/** A mesma condição da variante `estreita:` do CSS e do enquadramento da câmera. */
const telaEstreita = midia("(max-aspect-ratio: 1/1)");
const telaGrande = midia("(min-width: 1024px)");

/** Mouse de verdade (não toque). No servidor, falso. */
export function usePonteiroFino() {
  return useSyncExternalStore(ponteiroFino.assinar, ponteiroFino.ler, () => false);
}

/** Preferência de reduzir movimento. No servidor, verdadeiro (o seguro). */
export function useMovimentoReduzido() {
  return useSyncExternalStore(reduzir.assinar, reduzir.ler, () => true);
}

export function useTelaGrande() {
  return useSyncExternalStore(telaGrande.assinar, telaGrande.ler, () => false);
}

/** Tela mais alta que larga. No servidor, falso. */
export function useTelaEstreita() {
  return useSyncExternalStore(telaEstreita.assinar, telaEstreita.ler, () => false);
}

/** Efeitos de ponteiro (magnético, inclinação, cursor) só com mouse e sem reduzir movimento. */
export function useEfeitosDePonteiro() {
  const fino = usePonteiroFino();
  const reduzido = useMovimentoReduzido();
  return fino && !reduzido;
}
