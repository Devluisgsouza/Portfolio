"use client";

import { useEffect, useRef, useState } from "react";
import { useMovimentoReduzido, usePonteiroFino, useTelaGrande } from "../efeitos/preferencias";
import { EVENTO_SUDO } from "../prompt/eventos";
import type { CenaRetrato } from "./cena";


/**
 * Retrato do hero. A imagem estática em pontos é o que pinta primeiro (e o que fica
 * no celular e com "reduzir movimento"). No desktop com mouse, a cena em Three.js
 * é carregada depois da primeira pintura e assume o lugar dela.
 */
export function RetratoParticulas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [pronta, setPronta] = useState(false);
  const fino = usePonteiroFino();
  const grande = useTelaGrande();
  const reduzido = useMovimentoReduzido();
  const animar = fino && grande && !reduzido;

  useEffect(() => {
    if (!animar || !canvas.current) return;
    let cena: CenaRetrato | null = null;
    let cancelado = false;
    const el = canvas.current;

    const carregar = () =>
      import("./cena")
        .then(({ criarCena }) => criarCena(el, "/imagens/retrato/mapa.png"))
        .then((c) => {
          if (cancelado) return c.destruir();
          cena = c;
          setPronta(true);
        })
        .catch(() => {
          // Sem WebGL: a imagem estática continua no lugar, sem erro para o visitante.
        });

    const ocioso = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 200));
    const id = ocioso(() => void carregar());
    const aoSudo = () => cena?.sudo();
    window.addEventListener(EVENTO_SUDO, aoSudo);

    return () => {
      cancelado = true;
      if (window.cancelIdleCallback && typeof id === "number") window.cancelIdleCallback(id);
      window.removeEventListener(EVENTO_SUDO, aoSudo);
      cena?.destruir();
      setPronta(false);
    };
  }, [animar]);

  return (
    <div className="relative aspect-square w-full">
      {/* Halo atrás do retrato. */}
      <div
        aria-hidden
        className="absolute inset-[8%] rounded-full"
        style={{ background: "radial-gradient(circle at 55% 45%, rgb(108 68 217 / 0.45), transparent 65%)" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- export estático; a imagem já é WebP otimizado */}
      <img
        src="/imagens/retrato/pontos.webp"
        alt="Retrato de Luis Guilherme de Souza desenhado em pontos de luz lilás, com a mão no queixo, pensativo"
        width={900}
        height={900}
        fetchPriority="high"
        className={`relative size-full object-contain transition-opacity duration-700 ${pronta ? "opacity-0" : "opacity-100"}`}
      />
      {animar && (
        <canvas
          ref={canvas}
          aria-hidden
          className={`absolute inset-0 size-full transition-opacity duration-700 ${pronta ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
