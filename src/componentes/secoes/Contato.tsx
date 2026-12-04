"use client";

import { ArrowUpRight, Check, Copy, GithubLogo, LinkedinLogo, MapPin, WhatsappLogo } from "@phosphor-icons/react";
import { useState } from "react";
import { contatos, email } from "@/conteudo/contato";
import { perfil } from "@/conteudo/perfil";
import { Magnetico } from "../efeitos/Magnetico";
import { Revelar } from "../efeitos/Revelar";

const ICONES = { whatsapp: WhatsappLogo, github: GithubLogo, linkedin: LinkedinLogo } as const;

export async function copiarEmail() {
  await navigator.clipboard.writeText(email);
}

export function Contato() {
  const [copiado, setCopiado] = useState(false);
  const outros = contatos.filter((c) => c.id !== "email");

  const copiar = async () => {
    try {
      await copiarEmail();
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2200);
    } catch {
      // Sem permissão de área de transferência: o link de e-mail continua funcionando.
    }
  };

  return (
    <section
      id="contato"
      data-trecho="contato"
      aria-labelledby="titulo-contato"
      className="relative mx-auto flex max-w-6xl flex-col justify-center px-5 py-24 lg:py-32 jornada:min-h-[100dvh]"
    >
      <Revelar className="veu">
        <h2 id="titulo-contato" className="font-titulo text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.035em]">
          Tem uma ideia?
          <br />
          <span className="texto-luz">Vamos colocar no ar.</span>
        </h2>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-texto-2">
          Tem um projeto em mente ou quer conversar? Estou aberto a novas oportunidades e respondo rápido.
        </p>
      </Revelar>

      <Revelar atraso={0.1} className="mt-12 flex flex-wrap items-center gap-3">
        <Magnetico>
          <a
            href={`mailto:${email}`}
            className="inline-flex h-14 min-w-0 items-center gap-3 rounded-full bg-lav-500 px-7 text-lg font-semibold text-fundo shadow-brilho transition-colors hover:bg-lav-300 active:scale-[0.97]"
          >
            <span className="[overflow-wrap:anywhere]">{email}</span>
            <ArrowUpRight weight="bold" className="size-5 shrink-0" aria-hidden />
          </a>
        </Magnetico>
        <button
          type="button"
          onClick={copiar}
          className="vidro inline-flex h-14 items-center gap-2 rounded-full px-5 font-medium transition-colors hover:border-linha-forte active:scale-[0.97]"
        >
          {copiado ? <Check weight="bold" className="size-5 text-lav-300" aria-hidden /> : <Copy className="size-5" aria-hidden />}
          <span aria-live="polite">{copiado ? "Copiado" : "Copiar e-mail"}</span>
        </button>
      </Revelar>

      <ul className="mt-14 grid gap-3 md:grid-cols-3">
        {outros.map((c, i) => {
          const Icone = ICONES[c.id as keyof typeof ICONES];
          return (
            <Revelar key={c.id} como="li" atraso={0.15 + i * 0.06}>
              <a
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group vidro flex items-center gap-4 rounded-card p-5 transition-colors hover:border-linha-forte"
              >
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-lav-50/10 text-lav-200">
                  <Icone className="size-6" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-titulo text-lg font-bold">{c.rotulo}</span>
                  <span className="block truncate font-mono text-sm text-texto-3">{c.valor}</span>
                </span>
                <ArrowUpRight className="size-5 shrink-0 text-texto-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
              </a>
            </Revelar>
          );
        })}
      </ul>

      <p className="mt-8 flex items-center gap-2 text-texto-3">
        <MapPin className="size-4" aria-hidden />
        {perfil.cidade}, {perfil.estado}, {perfil.pais}
      </p>
    </section>
  );
}
