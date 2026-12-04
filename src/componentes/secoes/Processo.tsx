"use client";

import { motion, useReducedMotion } from "motion/react";
import { etapas } from "@/conteudo/processo";
import { Revelar } from "../efeitos/Revelar";

/**
 * Da ideia ao produto no ar: cinco etapas ligadas por uma linha que se desenha
 * quando a seção entra na tela. No desktop o fluxo é horizontal; no celular, vertical.
 * Cada etapa tem um mini terminal cujas linhas aparecem em sequência.
 */
export function Processo() {
  const reduzido = useReducedMotion();
  const desenhar = (eixo: "x" | "y") =>
    reduzido
      ? {}
      : {
          initial: { [eixo === "x" ? "scaleX" : "scaleY"]: 0 },
          whileInView: { [eixo === "x" ? "scaleX" : "scaleY"]: 1 },
          viewport: { once: true, amount: 0.4 },
          transition: { duration: 1.6, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section id="processo" aria-labelledby="titulo-processo" className="relative mx-auto max-w-6xl px-5 py-24 lg:py-32">
      <Revelar>
        <h2 id="titulo-processo" className="titulo-secao max-w-[18ch]">
          Como eu trabalho com IA
        </h2>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-texto-2">
          Da ideia ao produto no ar, com agentes de IA em cada etapa e eu decidindo o que importa.
        </p>
      </Revelar>

      <div className="relative mt-14 lg:mt-20">
        {/* Linha horizontal (desktop) passando pelos nós. */}
        <motion.div
          aria-hidden
          {...desenhar("x")}
          className="absolute top-[7px] right-[10%] left-[10%] hidden h-px origin-left bg-gradient-to-r from-lav-700 via-lav-300 to-lav-700 lg:block"
        />
        {/* Linha vertical (celular). */}
        <motion.div
          aria-hidden
          {...desenhar("y")}
          className="absolute top-2 bottom-2 left-[7px] w-px origin-top bg-gradient-to-b from-lav-700 via-lav-300 to-lav-700 lg:hidden"
        />

        <ol className="grid gap-10 lg:grid-cols-5 lg:gap-5">
          {etapas.map((etapa, i) => (
            <Revelar key={etapa.titulo} como="li" atraso={0.15 + i * 0.12} className="relative pl-9 lg:pl-0 lg:text-center">
              <span
                aria-hidden
                className="absolute top-0 left-0 size-[15px] rounded-full border-2 border-lav-300 bg-fundo shadow-[0_0_18px_rgb(150_113_246/0.8)] lg:relative lg:mx-auto lg:block"
              />
              <h3 className="font-titulo text-xl font-bold tracking-tight lg:mt-6">{etapa.titulo}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-texto-2">{etapa.texto}</p>
              <div className="vidro relative mt-4 rounded-interno p-3.5 text-left font-mono text-[12px] leading-6">
                <p className="sr-only">Exemplo no terminal: {etapa.terminal.join(", ")}</p>
                {etapa.terminal.map((linha, j) => (
                  <motion.p
                    key={linha}
                    aria-hidden
                    className={`truncate ${linha.startsWith("ok:") ? "text-lav-300" : linha.startsWith(">") ? "text-texto" : "text-texto-3"}`}
                    initial={reduzido ? false : { opacity: 0, x: -6 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.12 + j * 0.25, duration: 0.3 }}
                  >
                    {linha}
                  </motion.p>
                ))}
              </div>
            </Revelar>
          ))}
        </ol>
      </div>
    </section>
  );
}
