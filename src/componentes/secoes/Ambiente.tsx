"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Fundo fixo: malha de pontos (lembra uma rede) e três luzes desfocadas em
 * camadas que andam em velocidades diferentes na rolagem (parallax).
 * Gradientes radiais em vez de filter: blur, que pesaria no celular.
 */
export function Ambiente() {
  const reduzido = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], ["0vh", reduzido ? "0vh" : "-60vh"]);
  const y2 = useTransform(scrollYProgress, [0, 1], ["0vh", reduzido ? "0vh" : "-25vh"]);
  const y3 = useTransform(scrollYProgress, [0, 1], ["0vh", reduzido ? "0vh" : "-90vh"]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" style={{ zIndex: "var(--z-ambiente)" }}>
      <div
        className="absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: "radial-gradient(rgb(221 208 255 / 0.22) 1px, transparent 1.2px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 30%, #000 20%, transparent 75%)",
        }}
      />
      <motion.div
        style={{ y: y1, background: "radial-gradient(circle, rgb(108 68 217 / 0.42), transparent 62%)" }}
        className="absolute -top-[20vh] -left-[15vw] size-[70vmax]"
      />
      <motion.div
        style={{ y: y2, background: "radial-gradient(circle, rgb(75 46 131 / 0.55), transparent 60%)" }}
        className="absolute top-[35vh] -right-[25vw] size-[75vmax]"
      />
      <motion.div
        style={{ y: y3, background: "radial-gradient(circle, rgb(150 113 246 / 0.18), transparent 60%)" }}
        className="absolute top-[110vh] left-[10vw] size-[60vmax]"
      />
    </div>
  );
}
