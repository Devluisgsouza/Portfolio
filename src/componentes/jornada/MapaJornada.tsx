"use client";

import { motion, useScroll } from "motion/react";
import { useEffect, useState } from "react";
import { luguys, projetos } from "@/conteudo/projetos";
import { rolarPara } from "../efeitos/rolagem";

type Ponto = { rotulo: string; alvo: string; trechos: (id: string) => boolean };

const PONTOS: Ponto[] = [
  { rotulo: "Início", alvo: "inicio", trechos: (id) => id === "inicio" },
  { rotulo: luguys.nome, alvo: luguys.slug, trechos: (id) => id.startsWith(`${luguys.slug}-`) },
  ...projetos.map((p) => ({
    rotulo: p.nome,
    alvo: p.slug,
    trechos: (id: string) => id === `projeto-${p.slug}`,
  })),
  { rotulo: "Processo", alvo: "processo", trechos: (id) => id === "processo" },
  { rotulo: "Habilidades", alvo: "habilidades", trechos: (id) => id === "habilidades" },
  { rotulo: "Sobre", alvo: "sobre", trechos: (id) => id === "sobre" },
  { rotulo: "Contato", alvo: "contato", trechos: (id) => id === "contato" },
];

/**
 * Mapa da jornada: no desktop largo, uma trilha lateral com um ponto por parada
 * (clicar voa até lá); abaixo disso, uma barra fina de progresso no topo.
 */
export function MapaJornada() {
  const [ativo, setAtivo] = useState(0);
  const { scrollYProgress } = useScroll();

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          const id = (e.target as HTMLElement).dataset.trecho ?? "";
          const i = PONTOS.findIndex((p) => p.trechos(id));
          if (i >= 0) setAtivo(i);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("[data-trecho]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <motion.div
        aria-hidden
        className="fixed inset-x-0 top-0 h-0.5 origin-left bg-gradient-to-r from-lav-700 via-lav-300 to-lav-50 xl:hidden"
        style={{ scaleX: scrollYProgress, zIndex: "var(--z-cabecalho)" }}
      />

      <nav
        aria-label="Mapa da jornada"
        className="fixed top-1/2 right-6 hidden -translate-y-1/2 xl:block"
        style={{ zIndex: "var(--z-cabecalho)" }}
      >
        <ol className="relative flex flex-col gap-1">
          <span aria-hidden className="absolute top-1 bottom-1 left-[5px] w-px bg-linha" />
          <motion.span
            aria-hidden
            className="absolute top-1 bottom-1 left-[5px] w-px origin-top bg-lav-300"
            style={{ scaleY: scrollYProgress }}
          />
          {PONTOS.map((p, i) => {
            const atual = i === ativo;
            return (
              <li key={p.alvo} className="group relative flex items-center">
                <button
                  type="button"
                  onClick={() => rolarPara(p.alvo)}
                  aria-current={atual ? "step" : undefined}
                  aria-label={`Ir para ${p.rotulo}`}
                  className="relative -mx-[6.5px] grid size-6 cursor-pointer place-items-center rounded-full"
                >
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      atual
                        ? "size-[11px] bg-lav-300 shadow-[0_0_12px_rgb(188_166_255/0.9)]"
                        : i < ativo
                          ? "size-[7px] bg-lav-500"
                          : "size-[7px] border border-linha-forte bg-fundo"
                    }`}
                  />
                </button>
                <span
                  aria-hidden
                  data-sem-lente
                  className={`vidro pointer-events-none absolute right-6 rounded-full px-2.5 py-1 font-mono text-[11px] whitespace-nowrap opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100 ${
                    atual ? "text-lav-200" : "text-texto-2"
                  }`}
                >
                  {p.rotulo}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
