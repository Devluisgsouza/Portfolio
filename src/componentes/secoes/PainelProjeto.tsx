"use client";

import { ArrowUpRight, X } from "@phosphor-icons/react";
import { useEffect, useRef } from "react";
import type { Projeto } from "@/conteudo/tipos";
import { pausarRolagem } from "../efeitos/rolagem";
import { Imagem } from "../ui/Imagem";

type Props = { projeto: Projeto | null; aoFechar: () => void };

/**
 * Painel com a apresentação completa de um projeto. <dialog> nativo: prende o foco,
 * fecha no Esc e devolve o foco ao card. Cabeçalho e rodapé fixos, só o miolo rola.
 */
export function PainelProjeto({ projeto, aoFechar }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (projeto && !d.open) {
      d.showModal();
      pausarRolagem(true);
    } else if (!projeto && d.open) {
      d.close();
    }
  }, [projeto]);

  const fechar = () => {
    pausarRolagem(false);
    aoFechar();
  };

  return (
    <dialog
      ref={ref}
      onClose={fechar}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-labelledby="painel-titulo"
      className="m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-none overflow-hidden rounded-card border border-linha-forte bg-superficie p-0 text-texto shadow-brilho-suave backdrop:bg-transparent sm:w-[min(920px,calc(100%-3rem))]"
    >
      {projeto && (
        <div className="flex max-h-[92dvh] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-linha px-5 py-4 sm:px-7">
            <div className="min-w-0">
              <p className="font-mono text-xs text-lav-300">{projeto.tipo}</p>
              <h2 id="painel-titulo" className="mt-1 font-titulo text-2xl font-extrabold tracking-tight sm:text-3xl">
                {projeto.nome}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="grid size-10 shrink-0 place-items-center rounded-full border border-linha transition-colors hover:border-linha-forte hover:bg-lav-50/5"
              aria-label="Fechar"
            >
              <X className="size-5" />
            </button>
          </header>

          <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">
            <div className="grid items-start gap-4 sm:grid-cols-[1fr_auto]">
              <div className="overflow-hidden rounded-interno border border-linha">
                <Imagem imagem={projeto.capa} tamanhos="(min-width: 640px) 680px, 100vw" className="w-full" />
              </div>
              {projeto.celular && (
                <div className="hidden overflow-hidden rounded-interno border border-linha sm:block sm:w-[150px]">
                  <Imagem imagem={projeto.celular} tamanhos="150px" className="w-full" />
                </div>
              )}
            </div>
            {projeto.observacao && <p className="mt-3 text-sm text-texto-3">{projeto.observacao}</p>}

            <div className="mt-8 grid gap-8 md:grid-cols-2">
              <div className="space-y-6">
                <Bloco titulo="O que é">{projeto.oQueE}</Bloco>
                <Bloco titulo="Para quem">{projeto.paraQuem}</Bloco>
                <Bloco titulo="O problema">{projeto.problema}</Bloco>
              </div>
              <div className="space-y-6">
                <div>
                  <h3 className="font-titulo text-lg font-bold">Funcionalidades</h3>
                  <ul className="mt-3 space-y-2.5">
                    {projeto.funcionalidades.map((f) => (
                      <li key={f} className="flex gap-3 leading-relaxed text-texto-2">
                        <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-lav-300" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <Bloco titulo="O papel da IA">{projeto.papelIA}</Bloco>
              </div>
            </div>

            <ul className="mt-8 flex flex-wrap gap-2" aria-label={`Tecnologias do ${projeto.nome}`}>
              {projeto.tecnologias.map((t) => (
                <li key={t} className="rounded-full border border-linha bg-lav-50/5 px-3 py-1 font-mono text-xs text-lav-200">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <footer className="flex items-center justify-end border-t border-linha px-5 py-4 sm:px-7">
            <a
              href={projeto.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-lav-500 px-5 font-semibold whitespace-nowrap text-fundo shadow-brilho transition-colors hover:bg-lav-300 active:scale-[0.97]"
            >
              Abrir o projeto <ArrowUpRight weight="bold" className="size-4" aria-hidden />
            </a>
          </footer>
        </div>
      )}
    </dialog>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: string }) {
  return (
    <div>
      <h3 className="font-titulo text-lg font-bold">{titulo}</h3>
      <p className="mt-2 leading-relaxed text-texto-2">{children}</p>
    </div>
  );
}
