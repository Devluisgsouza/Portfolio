"use client";

import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef } from "react";

type Props = {
  src: string;
  alt: string;
  largura: number;
  altura: number;
  /** 0 = mosaico grosso (do tamanho dos pontos do retrato 3D), 1 = foto nítida. */
  nitidez: MotionValue<number>;
  className?: string;
};

/** Blocos na largura no começo: perto da grade de pontos do retrato em partículas. */
const BLOCOS_INICIO = 24;

/**
 * Foto que se constrói a partir da versão pixelada: um canvas do tamanho do número de blocos,
 * ampliado com `image-rendering: pixelated`, vai ganhando resolução até virar a própria foto.
 * Redesenha só quando o número de blocos muda (barato). A <img> fica sempre no DOM (texto
 * alternativo e layout) e aparece por inteiro no fim.
 */
export function FotoPixelada({ src, alt, largura, altura, nitidez, className }: Props) {
  const img = useRef<HTMLImageElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const ultimo = useRef(0);

  const desenhar = useCallback(
    (n: number) => {
      const c = tela.current;
      const foto = img.current;
      if (!c || !foto || !foto.complete || foto.naturalWidth === 0) return;
      // Blocos crescem em progressão geométrica: o salto entre níveis parece constante.
      const final = foto.clientWidth || largura;
      const blocos = Math.round(BLOCOS_INICIO * Math.pow(final / BLOCOS_INICIO, Math.min(Math.max(n, 0), 1)));
      if (blocos === ultimo.current) return;
      ultimo.current = blocos;
      const alto = Math.max(1, Math.round((blocos * altura) / largura));
      c.width = blocos;
      c.height = alto;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "medium";
      ctx.clearRect(0, 0, blocos, alto);
      ctx.drawImage(foto, 0, 0, blocos, alto);
    },
    [altura, largura],
  );

  useMotionValueEvent(nitidez, "change", desenhar);
  useEffect(() => {
    const foto = img.current;
    const aoCarregar = () => {
      ultimo.current = 0;
      desenhar(nitidez.get());
    };
    if (foto?.complete) aoCarregar();
    foto?.addEventListener("load", aoCarregar);
    return () => foto?.removeEventListener("load", aoCarregar);
  }, [desenhar, nitidez]);

  // A foto real assume no fim; o mosaico some junto, e um véu lavanda acompanha o começo.
  const opacidadeFoto = useTransform(nitidez, [0.82, 1], [0, 1]);
  const opacidadeMosaico = useTransform(nitidez, [0.9, 1], [1, 0]);
  const tom = useTransform(nitidez, [0, 0.7], [0.55, 0]);

  return (
    <div className={`relative ${className ?? ""}`}>
      <motion.img
        ref={img}
        src={src}
        alt={alt}
        width={largura}
        height={altura}
        loading="lazy"
        decoding="async"
        className="relative block w-full"
        style={{ opacity: opacidadeFoto }}
      />
      <motion.canvas
        ref={tela}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full [image-rendering:pixelated]"
        style={{ opacity: opacidadeMosaico }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-lav-700 mix-blend-color"
        style={{ opacity: tom }}
      />
    </div>
  );
}
