"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { categorias } from "@/conteudo/habilidades";
import { Revelar } from "../efeitos/Revelar";
import { focarHabilidade } from "../prompt/eventos";

/**
 * Habilidades: na jornada, cada área é um aglomerado de neurônios ao lado do painel;
 * escolher uma área leva a câmera até ela e acende o aglomerado.
 * Abas acessíveis por teclado (setas); quebram em duas linhas para todas ficarem à vista. Cada tecnologia é o ícone dela (ou o nome, quando não há logo); tocar ou focar mostra onde ela foi usada.
 */
export function Habilidades() {
  const [indice, setIndice] = useState(0);
  const [foco, setFoco] = useState<number | null>(null);
  const reduzido = useReducedMotion();
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const categoria = categorias[indice]!;
  const item = foco === null ? null : categoria.itens[foco];

  const escolher = (i: number) => {
    setIndice(i);
    setFoco(null);
    focarHabilidade(i);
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
    <section
      id="habilidades"
      data-trecho="habilidades"
      aria-labelledby="titulo-habilidades"
      className="relative jornada:min-h-[150dvh]"
    >
      <div className="mx-auto flex max-w-6xl flex-col justify-center px-5 py-24 jornada:sticky jornada:top-0 jornada:h-dvh jornada:py-10 estreita:jornada:justify-end">
        <div className="w-full lg:max-w-[600px]">
          <Revelar className="veu">
            <h2 id="titulo-habilidades" className="titulo-secao">
              Habilidades
            </h2>
            <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-texto-2 estreita:jornada:hidden">
              IA no centro de tudo. Escolha uma área e toque num ícone para ver onde ela foi usada.
            </p>
          </Revelar>

          <Revelar className="vidro mt-6 overflow-hidden rounded-card">
            <div role="tablist" aria-label="Áreas" className="flex flex-wrap gap-1.5 border-b border-linha p-2">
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
                    className={`relative shrink-0 rounded-full px-3.5 py-2 text-sm whitespace-nowrap transition-colors ${
                      ativo ? "text-texto" : "text-texto-2 hover:bg-lav-50/5 hover:text-texto"
                    }`}
                  >
                    {ativo && (
                      <motion.span
                        layoutId={reduzido ? undefined : "aba-ativa"}
                        aria-hidden
                        className="absolute inset-0 rounded-full border border-lav-500/60 bg-lav-50/10"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                    <span className="relative font-titulo font-bold">{c.nome}</span>
                  </button>
                );
              })}
            </div>

            <div role="tabpanel" id={`${base}-painel`} aria-labelledby={`${base}-aba-${categoria.id}`}>
              <ul className="flex flex-wrap gap-2.5 p-4 sm:p-5">
                {categoria.itens.map((it, i) => (
                  <li key={it.nome}>
                    <button
                      type="button"
                      aria-pressed={foco === i}
                      aria-label={it.icone ? it.nome : undefined}
                      title={it.icone ? it.nome : undefined}
                      onClick={() => setFoco(foco === i ? null : i)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setFoco(i)}
                      onFocus={() => setFoco(i)}
                      className={
                        it.icone
                          ? `block size-12 rounded-[12px] transition-[scale,box-shadow] duration-200 active:scale-95 ${
                              foco === i ? "scale-110 shadow-[0_0_0_2px_var(--color-lav-300)]" : ""
                            }`
                          : `h-12 rounded-[12px] border px-3.5 text-[13px] transition-colors ${
                              foco === i
                                ? "border-lav-300 bg-lav-500 text-fundo"
                                : "border-linha-forte text-texto hover:border-lav-300 active:bg-lav-50/10"
                            }`
                      }
                    >
                      {it.icone ? (
                        // eslint-disable-next-line @next/next/no-img-element -- SVG local num export estático
                        <img src={`/imagens/icones/${it.icone}.svg`} alt="" width={48} height={48} loading="lazy" className="size-full" />
                      ) : (
                        it.nome
                      )}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="border-t border-linha px-4 py-3.5 sm:px-5" aria-live="polite">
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
          </Revelar>
        </div>
      </div>
    </section>
  );
}
