"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { useEfeitosDePonteiro } from "./preferencias";

/**
 * Inclinação 3D que segue o mouse e uma luz que acompanha o cursor por dentro do card.
 * Valores contínuos ficam em motion values (sem re-render do React).
 */
export function Inclinar({ children, className, graus = 7 }: { children: ReactNode; className?: string; graus?: number }) {
  const ativo = useEfeitosDePonteiro();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const mola = { stiffness: 160, damping: 18 };
  const rotY = useSpring(useTransform(px, [0, 1], [-graus, graus]), mola);
  const rotX = useSpring(useTransform(py, [0, 1], [graus, -graus]), mola);
  const luzX = useTransform(px, (v) => `${v * 100}%`);
  const luzY = useTransform(py, (v) => `${v * 100}%`);
  const luz = useMotionTemplate`radial-gradient(520px circle at ${luzX} ${luzY}, rgb(188 166 255 / 0.16), transparent 45%)`;

  if (!ativo) return <div className={className}>{children}</div>;

  const mover = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const soltar = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      className={`relative [transform-style:preserve-3d] ${className ?? ""}`}
      style={{ rotateX: rotX, rotateY: rotY, transformPerspective: 1100 }}
      onPointerMove={mover}
      onPointerLeave={soltar}
    >
      {children}
      <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit]" style={{ background: luz }} />
    </motion.div>
  );
}
