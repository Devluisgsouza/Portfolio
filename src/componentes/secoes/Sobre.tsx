"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { perfil } from "@/conteudo/perfil";
import { Inclinar } from "../efeitos/Inclinar";
import { useTelaGrande } from "../efeitos/preferencias";
import { Revelar } from "../efeitos/Revelar";
import { useJornadaAtiva } from "../jornada/useJornada";

const fatos = [
  { rotulo: "Formação", valor: perfil.formacao },
  { rotulo: "Base", valor: `${perfil.cidade}, ${perfil.estado}` },
  { rotulo: "Foco", valor: "Desenvolvimento com IA" },
  { rotulo: "Entrego", valor: "SaaS, sites, landing pages e apps" },
];

/**
 * Sobre: a jornada começa e termina no Luis. Na tela larga, a rede se recompõe no retrato
 * em partículas ao lado do texto e, antes de a câmera assentar, as partículas dão lugar à foto
 * real (mesma conta de progresso da cena: 0.30 a 0.42 do trecho). No celular e sem 3D, a foto aparece direto.
 */
export function Sobre() {
  const secao = useRef<HTMLElement>(null);
  const ativa = useJornadaAtiva();
  const grande = useTelaGrande();
  const { scrollYProgress } = useScroll({ target: secao, offset: ["start center", "end center"] });
  const surgir = useTransform(scrollYProgress, [0.3, 0.42], [0, 1]);
  const controlarFoto = ativa && grande;

  return (
    <section
      ref={secao}
      id="sobre"
      data-trecho="sobre"
      aria-labelledby="titulo-sobre"
      className="relative jornada:lg:min-h-[160dvh]"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 lg:grid-cols-2 lg:gap-16 jornada:lg:sticky jornada:lg:top-0 jornada:lg:h-dvh jornada:lg:py-10">
        <motion.div className="mx-auto w-full max-w-[400px]" style={controlarFoto ? { opacity: surgir } : undefined}>
          <Inclinar className="rounded-card" graus={5}>
            <div className="vidro relative overflow-hidden rounded-card">
              <div
                aria-hidden
                className="absolute inset-0"
                style={{ background: "radial-gradient(circle at 50% 35%, rgb(108 68 217 / 0.55), transparent 70%)" }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- export estático; WebP já otimizado */}
              <img
                src="/imagens/retrato/recorte.webp"
                alt="Foto de Luis Guilherme de Souza, de camisa polo branca, com a mão no queixo, olhando para o lado"
                width={900}
                height={900}
                loading="lazy"
                decoding="async"
                className="relative w-full"
              />
            </div>
          </Inclinar>
        </motion.div>

        <Revelar atraso={0.1} className="veu">
          <h2 id="titulo-sobre" className="titulo-secao">
            Sobre mim
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-texto-2">
            <p>
              Sou {perfil.nome}, tenho {perfil.idade} anos, moro em {perfil.cidade} ({perfil.estado}) e me formei em{" "}
              {perfil.formacao}. Na faculdade construí a base em banco de dados, análise de dados e desenvolvimento de software.
            </p>
            <p>
              Hoje meu trabalho é desenvolver com IA. Uso agentes para desenhar, escrever, testar e publicar produtos completos:
              sites, landing pages, apps e SaaS como o Vitto.
            </p>
            <p>Sou dedicado e responsável, gosto de aprender tecnologia nova e trabalho bem em equipe. Desafio é o que me move.</p>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-3">
            {fatos.map((f) => (
              <div key={f.rotulo} className="vidro rounded-interno p-4">
                <dt className="font-mono text-xs text-texto-3">{f.rotulo}</dt>
                <dd className="mt-1 font-medium [overflow-wrap:anywhere]">{f.valor}</dd>
              </div>
            ))}
          </dl>
        </Revelar>
      </div>
    </section>
  );
}
