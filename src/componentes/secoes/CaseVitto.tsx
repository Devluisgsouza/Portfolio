"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { passosVitto, vitto } from "@/conteudo/projetos";
import { Magnetico } from "../efeitos/Magnetico";
import { Revelar } from "../efeitos/Revelar";
import { TextoDecodificado } from "../efeitos/TextoDecodificado";
import { Imagem } from "../ui/Imagem";

const ENDERECOS: Record<string, string> = {
  problema: "vitto.ia.br",
  whatsapp: "vitto.ia.br/funcionalidades#whatsapp",
  prontuario: "vitto.ia.br/funcionalidades#prontuario",
  assistente: "vitto.ia.br/funcionalidades#vi",
  gestao: "vitto.ia.br/funcionalidades#financeiro",
  ia: "vitto.ia.br",
};

/** Janela de navegador com o print do passo ativo. */
function Janela({ ativo }: { ativo: number }) {
  const reduzido = useReducedMotion();
  const passo = passosVitto[ativo]!;
  const celular = passo.imagem.largura < 600;
  return (
    <div className="vidro overflow-hidden rounded-card shadow-brilho-suave">
      <div className="flex items-center gap-3 border-b border-linha px-4 py-3">
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-lav-50/20" />
          <span className="size-2.5 rounded-full bg-lav-50/20" />
          <span className="size-2.5 rounded-full bg-lav-50/20" />
        </span>
        <span className="truncate rounded-full bg-lav-50/5 px-3 py-1 font-mono text-xs text-texto-3">{ENDERECOS[passo.id]}</span>
      </div>
      <div className="relative aspect-[16/10] bg-superficie">
        <AnimatePresence initial={false}>
          <motion.div
            key={passo.id}
            className="absolute inset-0"
            initial={reduzido ? false : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <Imagem
              imagem={passo.imagem}
              tamanhos="(min-width: 1024px) 640px, 100vw"
              className={celular ? "mx-auto h-full w-auto object-contain py-4" : "size-full object-cover object-top"}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function CaseVitto() {
  const [ativo, setAtivo] = useState(0);
  const passos = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setAtivo(Number((e.target as HTMLElement).dataset.indice));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    passos.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <section id="vitto" aria-labelledby="titulo-vitto" className="relative mx-auto max-w-6xl px-5 py-24 lg:py-32">
      <Revelar>
        <p className="font-mono text-sm text-lav-300">Projeto principal · SaaS em produção</p>
        <h2 id="titulo-vitto" className="mt-3 font-titulo text-[clamp(3rem,9vw,7rem)] leading-[0.9] font-extrabold tracking-[-0.04em]">
          <TextoDecodificado texto="Vitto" />
        </h2>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-texto-2">{vitto.oQueE}</p>
      </Revelar>

      <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <ol className="relative">
          {passosVitto.map((p, i) => (
            <li
              key={p.id}
              ref={(el) => {
                passos.current[i] = el;
              }}
              data-indice={i}
              className="relative pb-12 pl-8 lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center lg:pb-0"
            >
              {/* Trilho com o ponto que acende no passo ativo. */}
              <span aria-hidden className="absolute top-2 bottom-0 left-[5px] w-px bg-linha lg:top-0" />
              <span
                aria-hidden
                className={`absolute top-1.5 left-0 size-[11px] rounded-full border transition-all duration-500 lg:top-1/2 lg:-translate-y-1/2 ${
                  i === ativo ? "border-lav-300 bg-lav-300 shadow-[0_0_16px_rgb(188_166_255/0.9)]" : "border-linha-forte bg-fundo"
                }`}
              />
              <div className={`transition-opacity duration-500 lg:max-w-[42ch] ${i === ativo ? "opacity-100" : "lg:opacity-40"}`}>
                <h3 className="font-titulo text-2xl font-bold tracking-tight">{p.titulo}</h3>
                <p className="mt-3 leading-relaxed text-texto-2">{p.texto}</p>
              </div>
              {/* No celular o print vem junto do texto. */}
              <div className="vidro mt-6 overflow-hidden rounded-interno lg:hidden">
                <Imagem
                  imagem={p.imagem}
                  tamanhos="100vw"
                  className={p.imagem.largura < 600 ? "mx-auto max-h-[70vh] w-auto" : "w-full"}
                />
              </div>
            </li>
          ))}
        </ol>

        <div className="hidden lg:block">
          <div className="sticky top-[max(6rem,calc(50vh-220px))]">
            <Janela ativo={ativo} />
            <p className="mt-4 font-mono text-xs text-texto-3" aria-hidden>
              {String(ativo + 1).padStart(2, "0")} / {String(passosVitto.length).padStart(2, "0")} · {passosVitto[ativo]!.titulo}
            </p>
          </div>
        </div>
      </div>

      <Revelar className="vidro mt-10 rounded-card p-6 sm:p-8 lg:mt-20">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="font-titulo text-xl font-bold">Construído com</h3>
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tecnologias do Vitto">
              {vitto.tecnologias.map((t) => (
                <li key={t} className="rounded-full border border-linha bg-lav-50/5 px-3 py-1 font-mono text-xs text-lav-200">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <Magnetico>
            <a
              href={vitto.url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="abrir ↗"
              className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-lav-500 px-6 font-semibold whitespace-nowrap text-fundo shadow-brilho transition-colors hover:bg-lav-300 active:scale-[0.97]"
            >
              Ver o Vitto no ar <ArrowUpRight weight="bold" className="size-4" aria-hidden />
            </a>
          </Magnetico>
        </div>
      </Revelar>
    </section>
  );
}
