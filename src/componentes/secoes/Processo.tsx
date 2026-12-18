"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { etapas } from "@/conteudo/processo";
import { useTelaEstreita } from "../efeitos/preferencias";
import { Revelar } from "../efeitos/Revelar";
import { Deslizante } from "../jornada/Deslizante";
import { SEM_SUBIR } from "../jornada/deslize";
import { etapaDoProgresso } from "../jornada/etapas";
import { useJornadaAtiva } from "../jornada/useJornada";

/**
 * Da ideia ao produto no ar. Na jornada, a câmera vê 5 nós em fila no alto da tela
 * e um pulso de luz acende cada etapa conforme a rolagem; a etapa acesa também
 * ganha destaque aqui no HTML (mesma conta da cena). Em tela estreita, as etapas
 * atravessam da direita para a esquerda, uma por vez. Sem 3D, as etapas aparecem ao entrar na tela.
 */
export function Processo() {
  const reduzido = useReducedMotion();
  const ativa = useJornadaAtiva();
  const estreita = useTelaEstreita();
  const secao = useRef<HTMLElement>(null);
  const [atual, setAtual] = useState(0);
  const { scrollYProgress } = useScroll({ target: secao, offset: ["start center", "end center"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const e = Math.min(etapas.length - 1, Math.floor(etapaDoProgresso(p, etapas.length)));
    if (e !== atual) setAtual(e);
  });

  return (
    <section
      ref={secao}
      id="processo"
      data-trecho="processo"
      // Pouso na 1ª etapa: a câmera já assentou (progresso ≥ 0,25) e a etapa 1 vai até 0,29.
      data-pouso={0.26}
      aria-labelledby="titulo-processo"
      className="relative larga:jornada:min-h-[220dvh]"
    >
      <div className="mx-auto flex max-w-6xl flex-col px-5 py-24 larga:jornada:sticky larga:jornada:top-0 larga:jornada:h-dvh larga:jornada:justify-end larga:jornada:pt-[24dvh] larga:jornada:pb-10 estreita:jornada:pt-0 estreita:jornada:pb-[40dvh]">
        <div className="estreita:jornada:flex estreita:jornada:h-dvh estreita:jornada:items-end estreita:jornada:pb-[12dvh]">
        <Revelar className="veu">
          <h2 id="titulo-processo" className="titulo-secao max-w-[18ch]">
            Como eu trabalho com IA
          </h2>
          <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-texto-2">
            Da ideia ao produto no ar, com agentes de IA em cada etapa e eu decidindo o que importa.
          </p>
        </Revelar>
        </div>

        {/* Miolo: em tela estreita, a luz da cena acende as etapas enquanto ele passa (ver Jornada.tsx). */}
        <ol data-miolo className="mt-10 grid gap-6 lg:grid-cols-5 lg:gap-4 estreita:jornada:mt-0 estreita:jornada:block">
          {etapas.map((etapa, i) => {
            // Tela estreita mostra uma etapa por vez: nenhuma fica apagada.
            const destaque = !ativa || estreita || i === atual;
            return (
              <Deslizante key={etapa.titulo} como="li" altura="curta">
              <Revelar atraso={0.1 + i * 0.08} className={`relative h-full estreita:jornada:h-auto ${SEM_SUBIR}`}>
                {/* Só o conteúdo esmaece: opacidade no card deixaria o vidro transparente e o texto disputaria com as estrelas. */}
                <div className={`vidro h-full rounded-card transition-colors duration-500 ${destaque ? "border-linha-forte" : ""}`}>
                <div className={`p-4 transition-opacity duration-500 ${destaque ? "opacity-100" : "opacity-75"}`}>
                <p className="font-mono text-xs text-lav-300" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 font-titulo text-lg font-bold tracking-tight">{etapa.titulo}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-texto-2">{etapa.texto}</p>
                <div className="relative mt-3 rounded-interno bg-fundo/60 p-3 font-mono text-[12px] leading-6 [@media(max-height:780px)]:hidden">
                  <p className="sr-only">Exemplo no terminal: {etapa.terminal.join(", ")}</p>
                  {etapa.terminal.map((linha, j) => (
                    <motion.p
                      key={linha}
                      aria-hidden
                      className={`truncate ${linha.startsWith("ok:") ? "text-lav-300" : linha.startsWith(">") ? "text-texto" : "text-texto-3"}`}
                      initial={reduzido ? false : { opacity: 0, x: -6 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + j * 0.2, duration: 0.3 }}
                    >
                      {linha}
                    </motion.p>
                  ))}
                </div>
                </div>
                </div>
              </Revelar>
              </Deslizante>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
