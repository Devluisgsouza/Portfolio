"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { PointerEvent, ReactNode } from "react";
import { useEfeitosDePonteiro } from "./preferencias";

/** Puxa o conteúdo na direção do cursor. Só com mouse e sem "reduzir movimento". */
export function Magnetico({ children, forca = 0.3 }: { children: ReactNode; forca?: number }) {
  const ativo = useEfeitosDePonteiro();
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 16, mass: 0.4 });

  if (!ativo) return <span className="inline-flex">{children}</span>;

  const mover = (e: PointerEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * forca);
    y.set((e.clientY - (r.top + r.height / 2)) * forca);
  };
  const soltar = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span className="inline-flex" style={{ x, y }} onPointerMove={mover} onPointerLeave={soltar}>
      {children}
    </motion.span>
  );
}
