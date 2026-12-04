"use client";

import { ArrowUpRight, Plus } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { projetos } from "@/conteudo/projetos";
import type { Projeto } from "@/conteudo/tipos";
import { Magnetico } from "../efeitos/Magnetico";
import { Revelar } from "../efeitos/Revelar";
import { EVENTO_ABRIR_PROJETO } from "../prompt/eventos";
import { Imagem } from "../ui/Imagem";
import { PainelProjeto } from "./PainelProjeto";

/**
 * Estação de um projeto: a câmera assenta no nó enquanto o card fica parado no meio da tela.
 * A tela 3D fica de um lado e o card do outro, alternando a cada projeto.
 * Sem 3D, o card ocupa a largura e traz o print ao lado do texto.
 */
function Estacao({ projeto, indice, aoAbrir }: { projeto: Projeto; indice: number; aoAbrir: () => void }) {
  const telaADireita = indice % 2 === 0;
  return (
    <article
      id={`projeto-${projeto.slug}`}
      data-trecho={`projeto-${projeto.slug}`}
      aria-labelledby={`titulo-${projeto.slug}`}
      className="relative jornada:min-h-[150dvh]"
    >
      <div
        className={`mx-auto flex max-w-6xl px-5 py-6 jornada:sticky jornada:top-0 jornada:h-dvh jornada:items-center estreita:jornada:items-end estreita:jornada:pb-6 ${
          telaADireita ? "lg:justify-start" : "lg:justify-end"
        }`}
      >
        {/* Sem 3D não há tela ao lado: o card ocupa a largura, com o print ao lado do texto. */}
        <Revelar className="vidro w-full rounded-card p-6 sm:p-7 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10 jornada:lg:block jornada:lg:max-w-[460px]">
          <div className="mb-5 overflow-hidden rounded-interno border border-linha lg:mb-0 jornada:hidden">
            <Imagem imagem={projeto.capa} tamanhos="(min-width: 1024px) 560px, 100vw" className="w-full" />
          </div>
          <div className="min-w-0">
          <p className="font-mono text-xs text-lav-300">
            <span aria-hidden>{String(indice + 2).padStart(2, "0")} · </span>
            {projeto.tipo}
          </p>
          <h3
            id={`titulo-${projeto.slug}`}
            className="mt-2 font-titulo text-[clamp(1.4rem,2.4vw,1.85rem)] leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]"
          >
            {projeto.nome}
          </h3>
          <p className="mt-3 leading-relaxed text-texto-2">{projeto.resumo}</p>
          <p className="mt-4 border-l-2 border-lav-500 pl-3 text-[15px] leading-relaxed text-texto-2 estreita:line-clamp-3">
            <span className="font-semibold text-lav-200">Papel da IA: </span>
            {projeto.papelIA}
          </p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Tecnologias do ${projeto.nome}`}>
            {projeto.tecnologias.slice(0, 3).map((t) => (
              <li key={t} className="rounded-full border border-linha bg-lav-50/5 px-3 py-1 font-mono text-xs text-lav-200">
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Magnetico>
              <a
                href={projeto.url}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="abrir ↗"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-lav-500 px-5 text-[15px] font-semibold whitespace-nowrap text-fundo shadow-brilho transition-colors hover:bg-lav-300 active:scale-[0.97]"
              >
                Ver no ar <ArrowUpRight weight="bold" className="size-4" aria-hidden />
              </a>
            </Magnetico>
            <button
              type="button"
              onClick={aoAbrir}
              aria-haspopup="dialog"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-linha-forte px-5 text-[15px] font-semibold whitespace-nowrap text-texto transition-colors hover:border-lav-300 hover:bg-lav-50/5 active:scale-[0.97]"
            >
              Detalhes <Plus weight="bold" className="size-4" aria-hidden />
            </button>
          </div>
          </div>
        </Revelar>
      </div>
    </article>
  );
}

export function Projetos() {
  const [aberto, setAberto] = useState<Projeto | null>(null);

  // Clicar numa tela 3D (ou outro atalho) pede os detalhes de um projeto.
  useEffect(() => {
    const aoPedir = (e: Event) => {
      const p = projetos.find((x) => x.slug === (e as CustomEvent<string>).detail);
      if (p) setAberto(p);
    };
    window.addEventListener(EVENTO_ABRIR_PROJETO, aoPedir);
    return () => window.removeEventListener(EVENTO_ABRIR_PROJETO, aoPedir);
  }, []);

  return (
    <section aria-labelledby="titulo-projetos" className="relative">
      {/* Travessia: uma sinapse longa entre o Vitto e os outros projetos. */}
      <div
        id="projetos"
        data-trecho="travessia"
        className="mx-auto flex max-w-6xl flex-col justify-center px-5 py-24 jornada:min-h-[100dvh] jornada:items-center jornada:text-center"
      >
        <Revelar className="veu">
          <h2 id="titulo-projetos" className="titulo-secao max-w-[16ch] jornada:mx-auto">
            Outros cinco projetos no ar.
          </h2>
          <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-texto-2 jornada:mx-auto">
            Sites para profissionais de saúde, aplicações com API e um chat. Todos publicados e funcionando.
          </p>
        </Revelar>
      </div>

      {projetos.map((p, i) => (
        <Estacao key={p.slug} projeto={p} indice={i} aoAbrir={() => setAberto(p)} />
      ))}

      <PainelProjeto projeto={aberto} aoFechar={() => setAberto(null)} />
    </section>
  );
}
