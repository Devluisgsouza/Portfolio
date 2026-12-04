"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  atraso?: number;
  className?: string;
  /** Elemento HTML a renderizar. */
  como?: "div" | "li" | "article" | "p";
};

/** Sobe e aparece ao entrar na tela, uma vez. Com "reduzir movimento", já nasce visível. */
export function Revelar({ children, atraso = 0, className, como = "div" }: Props) {
  const reduzido = useReducedMotion();
  const Comp = motion[como];
  return (
    <Comp
      className={className}
      initial={reduzido ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.7, delay: atraso, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Comp>
  );
}
