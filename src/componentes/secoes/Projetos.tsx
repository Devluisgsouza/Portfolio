"use client";

import { ArrowRight } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { projetos } from "@/conteudo/projetos";
import type { Projeto } from "@/conteudo/tipos";
import { Inclinar } from "../efeitos/Inclinar";
import { Revelar } from "../efeitos/Revelar";
import { rolarPara } from "../efeitos/rolagem";
import { EVENTO_ABRIR_PROJETO } from "../prompt/eventos";
import { Imagem } from "../ui/Imagem";
import { PainelProjeto } from "./PainelProjeto";

/**
 * Bento: 5 projetos, 5 células. No desktop (6 colunas):
 * linha 1-2: Coloproctologia (4x2) | Camila (2) / Weather (2); linha 3: FURIA (3) | Costs (3).
 * Abaixo de 768px, uma coluna.
 */
const CELULAS: Record<string, { celula: string; destaque?: boolean }> = {
  coloproctologia: { celula: "md:col-span-6 lg:col-span-4 lg:row-span-2", destaque: true },
  "camila-lichand": { celula: "md:col-span-3 lg:col-span-2" },
  "weather-city": { celula: "md:col-span-3 lg:col-span-2" },
  "chat-furia": { celula: "md:col-span-3" },
  costs: { celula: "md:col-span-3" },
};

function Card({ projeto, aoAbrir }: { projeto: Projeto; aoAbrir: () => void }) {
  const destaque = CELULAS[projeto.slug]?.destaque;
  return (
    <Inclinar className="h-full rounded-card" graus={destaque ? 4 : 7}>
      <button
        type="button"
        onClick={aoAbrir}
        data-cursor="abrir"
        aria-haspopup="dialog"
        className="group vidro relative flex h-full w-full flex-col overflow-hidden rounded-card text-left transition-[border-color,box-shadow] duration-500 hover:border-linha-forte hover:shadow-brilho-suave"
      >
        <div className={`relative overflow-hidden ${destaque ? "aspect-[16/10] lg:aspect-auto lg:flex-1" : "aspect-[16/10]"}`}>
          <Imagem
            imagem={projeto.capa}
            tamanhos={destaque ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 1024px) 360px, (min-width: 768px) 50vw, 100vw"}
            className={`absolute inset-0 size-full object-cover ${destaque ? "object-left-top" : "object-top"} transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]`}
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-superficie via-superficie/10 to-transparent" />
        </div>
        <div className="relative flex flex-col gap-2 p-5 sm:p-6">
          <p className="font-mono text-xs text-lav-300">{projeto.tipo}</p>
          <h3 className={`font-titulo font-extrabold tracking-tight [overflow-wrap:anywhere] ${destaque ? "text-2xl sm:text-3xl" : "text-2xl"}`}>{projeto.nome}</h3>
          <p className="leading-relaxed text-texto-2">{projeto.resumo}</p>
          <div className="mt-2 flex items-center justify-between gap-4">
            <p className="min-w-0 truncate font-mono text-xs text-texto-3">{projeto.tecnologias.slice(0, 3).join(" / ")}</p>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-lav-200">
              Ver detalhes <ArrowRight weight="bold" className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </div>
        </div>
      </button>
    </Inclinar>
  );
}

export function Projetos() {
  const [aberto, setAberto] = useState<Projeto | null>(null);

  // O modo prompt pode pedir para abrir um projeto pelo nome.
  useEffect(() => {
    const aoPedir = (e: Event) => {
      const slug = (e as CustomEvent<string>).detail;
      const p = projetos.find((x) => x.slug === slug);
      if (!p) return;
      rolarPara("projetos");
      window.setTimeout(() => setAberto(p), 650);
    };
    window.addEventListener(EVENTO_ABRIR_PROJETO, aoPedir);
    return () => window.removeEventListener(EVENTO_ABRIR_PROJETO, aoPedir);
  }, []);

  return (
    <section id="projetos" aria-labelledby="titulo-projetos" className="relative mx-auto max-w-6xl px-5 py-24 lg:py-28">
      <Revelar>
        <h2 id="titulo-projetos" className="titulo-secao max-w-[16ch]">
          Outros cinco projetos no ar.
        </h2>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-texto-2">
          Sites para profissionais de saúde, aplicações com API e um chat. Todos publicados e funcionando.
        </p>
      </Revelar>

      <ul className="mt-12 grid grid-cols-1 auto-rows-auto gap-4 md:grid-cols-6 lg:auto-rows-[minmax(250px,auto)] lg:gap-5">
        {projetos.map((p, i) => (
          <Revelar key={p.slug} como="li" atraso={i * 0.06} className={CELULAS[p.slug]?.celula}>
            <Card projeto={p} aoAbrir={() => setAberto(p)} />
          </Revelar>
        ))}
      </ul>

      <PainelProjeto projeto={aberto} aoFechar={() => setAberto(null)} />
    </section>
  );
}
