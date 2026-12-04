"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { categorias } from "@/conteudo/habilidades";
import { Revelar } from "../efeitos/Revelar";

/** Posição de cada tecnologia: duas órbitas alternadas quando há muitas, para os nomes não se tocarem. */
function posicoes(total: number) {
  const duasOrbitas = total > 7;
  return Array.from({ length: total }, (_, i) => {
    const angulo = (i / total) * Math.PI * 2 - Math.PI / 2 + (duasOrbitas ? 0.18 : 0);
    const fator = duasOrbitas && i % 2 === 1 ? 0.6 : 1;
    return { x: 50 + Math.cos(angulo) * 38 * fator, y: 50 + Math.sin(angulo) * 38 * fator };
  });
}

/**
 * Constelação: a categoria no centro e as tecnologias em órbita, ligadas por linhas.
 * Passar o mouse ou focar uma tecnologia mostra onde ela foi usada.
 * Abas acessíveis por teclado (setas). No celular, as tecnologias viram chips.
 */
export function Habilidades() {
  const [indice, setIndice] = useState(0);
  const [foco, setFoco] = useState<number | null>(null);
  const reduzido = useReducedMotion();
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const categoria = categorias[indice]!;
  const pos = posicoes(categoria.itens.length);
  const item = foco === null ? null : categoria.itens[foco];

  const escolher = (i: number) => {
    setIndice(i);
    setFoco(null);
  };

  const teclado = (e: KeyboardEvent<HTMLButtonElement>) => {
    const delta = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (delta === undefined) return;
    e.preventDefault();
    const proximo = (indice + delta + categorias.length) % categorias.length;
    escolher(proximo);
    abas.current[proximo]?.focus();
  };

  return (
    <section id="habilidades" aria-labelledby="titulo-habilidades" className="relative mx-auto max-w-6xl px-5 py-24 lg:py-32">
      <Revelar>
        <h2 id="titulo-habilidades" className="titulo-secao">
          Habilidades
        </h2>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-texto-2">
          IA no centro de tudo. Escolha uma área e passe pelas tecnologias para ver onde cada uma foi usada.
        </p>
      </Revelar>

      <div className="mt-12 grid gap-6 lg:grid-cols-[300px_1fr] lg:gap-8">
        <div
          role="tablist"
          aria-label="Áreas"
          aria-orientation="vertical"
          className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
        >
          {categorias.map((c, i) => {
            const ativo = i === indice;
            return (
              <button
                key={c.id}
                ref={(el) => {
                  abas.current[i] = el;
                }}
                role="tab"
                id={`${base}-aba-${c.id}`}
                aria-selected={ativo}
                aria-controls={`${base}-painel`}
                tabIndex={ativo ? 0 : -1}
                onClick={() => escolher(i)}
                onKeyDown={teclado}
                className={`relative shrink-0 rounded-full px-4 py-2.5 text-left whitespace-nowrap transition-colors lg:rounded-interno lg:px-5 lg:py-4 lg:whitespace-normal ${
                  ativo ? "bg-lav-50/10 text-texto" : "text-texto-2 hover:bg-lav-50/5 hover:text-texto"
                }`}
              >
                {ativo && (
                  <motion.span
                    layoutId={reduzido ? undefined : "aba-ativa"}
                    aria-hidden
                    className="absolute inset-0 rounded-[inherit] border border-lav-500/60 shadow-brilho"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <span className={`relative block font-titulo font-bold ${i === 0 ? "lg:text-xl" : ""}`}>{c.nome}</span>
                <span className="relative hidden font-mono text-xs text-texto-3 lg:block">
                  {i === 0 ? "especialidade · " : ""}
                  {c.itens.length} tecnologias
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`${base}-painel`}
          aria-labelledby={`${base}-aba-${categoria.id}`}
          className="vidro relative overflow-hidden rounded-card"
        >
          {/* Constelação (tablet e desktop). */}
          <div className="relative hidden aspect-[16/11] md:block">
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
              {pos.map((p, i) => (
                <motion.line
                  key={`${categoria.id}-${i}`}
                  x1={50}
                  y1={50}
                  x2={p.x}
                  y2={p.y}
                  vectorEffect="non-scaling-stroke"
                  stroke={foco === i ? "#bca6ff" : "rgb(188 166 255 / 0.22)"}
                  strokeWidth={foco === i ? 1.5 : 1}
                  initial={reduzido ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: i * 0.04 }}
                />
              ))}
            </svg>

            <div className="absolute top-1/2 left-1/2 w-[30%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,var(--color-superficie)_65%,transparent)] px-4 py-8 text-center">
              <div className="mx-auto mb-3 size-3 rounded-full bg-lav-300 shadow-[0_0_24px_6px_rgb(150_113_246/0.6)]" aria-hidden />
              <p className="font-titulo text-lg leading-tight font-extrabold">{categoria.nome}</p>
            </div>

            <AnimatePresence mode="popLayout">
              {categoria.itens.map((it, i) => (
                <motion.button
                  key={`${categoria.id}-${it.nome}`}
                  type="button"
                  aria-label={`${it.nome}: usado em ${it.usadoEm}`}
                  onPointerEnter={() => setFoco(i)}
                  onPointerLeave={() => setFoco(null)}
                  onFocus={() => setFoco(i)}
                  onBlur={() => setFoco(null)}
                  initial={reduzido ? false : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: "spring", stiffness: 260, damping: 22, delay: reduzido ? 0 : i * 0.035 }}
                  style={{ left: `${pos[i]!.x}%`, top: `${pos[i]!.y}%` }}
                  className={`absolute -translate-1/2 rounded-full border px-3 py-1.5 text-[13px] whitespace-nowrap transition-colors ${
                    foco === i ? "border-lav-300 bg-lav-500 text-fundo" : "border-linha-forte bg-superficie/80 text-texto hover:border-lav-300"
                  }`}
                >
                  {it.nome}
                </motion.button>
              ))}
            </AnimatePresence>
          </div>

          {/* Celular: chips. */}
          <ul className="flex flex-wrap gap-2 p-5 md:hidden">
            {categoria.itens.map((it, i) => (
              <li key={it.nome}>
                <button
                  type="button"
                  aria-pressed={foco === i}
                  onClick={() => setFoco(foco === i ? null : i)}
                  className={`rounded-full border px-3 py-1.5 text-[13px] transition-colors ${
                    foco === i ? "border-lav-300 bg-lav-500 text-fundo" : "border-linha-forte text-texto active:bg-lav-50/10"
                  }`}
                >
                  {it.nome}
                </button>
              </li>
            ))}
          </ul>

          <div className="border-t border-linha px-5 py-4 sm:px-6" aria-live="polite">
            {item ? (
              <p className="text-[15px]">
                <span className="font-semibold text-lav-200">{item.nome}</span>
                <span className="text-texto-2"> · usado em {item.usadoEm}</span>
              </p>
            ) : (
              <p className="text-[15px] text-texto-2">{categoria.descricao}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
