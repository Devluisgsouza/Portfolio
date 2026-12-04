"use client";

import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { useEfeitosDePonteiro } from "./preferencias";

type Modo = "normal" | "link" | "texto" | "rotulo" | "oculto";

/**
 * Cursor personalizado que reage ao que está embaixo dele:
 * cresce em links e botões, mostra um rótulo onde há `data-cursor="rótulo"`,
 * vira um traço sobre texto e some sobre campos de digitação.
 * Só existe com mouse e sem "reduzir movimento"; é decoração (aria-hidden).
 */
export function Cursor() {
  const ativo = useEfeitosDePonteiro();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 520, damping: 40, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 520, damping: 40, mass: 0.5 });
  const [modo, setModo] = useState<Modo>("normal");
  const [rotulo, setRotulo] = useState("");
  const [pressionado, setPressionado] = useState(false);

  useEffect(() => {
    if (!ativo) return;
    document.documentElement.classList.add("cursor-ativo");

    const mover = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const sobre = (e: PointerEvent) => {
      const el = e.target as HTMLElement;
      const comRotulo = el.closest<HTMLElement>("[data-cursor]");
      let novo: Modo = "normal";
      if (el.closest("input, textarea, select")) novo = "oculto";
      else if (comRotulo) novo = "rotulo";
      else if (el.closest("a, button, [role='button'], summary, label")) novo = "link";
      else if (el.closest("p, h1, h2, h3, li")) novo = "texto";
      setModo(novo);
      setRotulo(comRotulo?.dataset.cursor ?? "");
    };
    const sair = () => setModo("oculto");
    const baixo = () => setPressionado(true);
    const cima = () => setPressionado(false);

    window.addEventListener("pointermove", mover, { passive: true });
    document.addEventListener("pointerover", sobre);
    document.documentElement.addEventListener("pointerleave", sair);
    window.addEventListener("pointerdown", baixo);
    window.addEventListener("pointerup", cima);
    return () => {
      document.documentElement.classList.remove("cursor-ativo");
      window.removeEventListener("pointermove", mover);
      document.removeEventListener("pointerover", sobre);
      document.documentElement.removeEventListener("pointerleave", sair);
      window.removeEventListener("pointerdown", baixo);
      window.removeEventListener("pointerup", cima);
    };
  }, [ativo, x, y]);

  if (!ativo) return null;

  const tamanho = { normal: 14, link: 44, texto: 4, rotulo: 88, oculto: 0 }[modo];
  const altura = modo === "texto" ? 26 : tamanho;

  return (
    <>
      {/* Ponto exato: segue sem mola, para a mira nunca atrasar. */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 size-1.5 -translate-1/2 rounded-full bg-lav-50"
        style={{ x, y, zIndex: "var(--z-cursor)", opacity: modo === "oculto" || modo === "texto" ? 0 : 1 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 grid place-items-center rounded-full border border-lav-300/70 font-mono text-[11px] text-fundo"
        style={{ x: sx, y: sy, translateX: "-50%", translateY: "-50%", zIndex: "var(--z-cursor)" }}
        animate={{
          width: tamanho,
          height: altura,
          scale: pressionado ? 0.82 : 1,
          backgroundColor: modo === "rotulo" ? "rgb(188 166 255 / 0.95)" : modo === "texto" ? "rgb(188 166 255 / 0.9)" : "rgb(188 166 255 / 0)",
          borderRadius: modo === "texto" ? 2 : 999,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
      >
        <AnimatePresence>
          {modo === "rotulo" && (
            <motion.span key={rotulo} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
              {rotulo}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
