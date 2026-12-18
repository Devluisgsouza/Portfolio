"use client";

import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useEffect, useRef } from "react";
import { perfil } from "@/conteudo/perfil";
import { FotoPixelada } from "../efeitos/FotoPixelada";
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
 * em partículas ao lado do texto; as partículas somem e a foto real se constrói a partir
 * de um mosaico pixelado (mesma conta de progresso da cena: começa em 0.28 do trecho e
 * fica nítida em 0.47, antes de a câmera assentar). No celular e sem 3D, a mesma
 * transformação roda uma vez, pelo tempo, quando a foto entra na tela.
 */
export function Sobre() {
  const secao = useRef<HTMLElement>(null);
  const moldura = useRef<HTMLDivElement>(null);
  const ativa = useJornadaAtiva();
  const grande = useTelaGrande();
  const reduzido = useReducedMotion();
  const pelaRolagem = ativa && grande;
  const { scrollYProgress } = useScroll({ target: secao, offset: ["start center", "end center"] });
  const surgir = useTransform(scrollYProgress, [0.28, 0.33], [0, 1]);
  const nitidez = useMotionValue(0);
  const visivel = useInView(moldura, { once: true, amount: 0.4 });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    if (pelaRolagem) nitidez.set(Math.min(Math.max((p - 0.29) / (0.47 - 0.29), 0), 1));
  });
  useEffect(() => {
    if (pelaRolagem) {
      const p = scrollYProgress.get();
      nitidez.set(Math.min(Math.max((p - 0.29) / (0.47 - 0.29), 0), 1));
      return;
    }
    if (reduzido) {
      nitidez.set(1);
      return;
    }
    if (!visivel) return;
    const a = animate(nitidez, 1, { duration: 1.6, ease: [0.65, 0, 0.35, 1] });
    return () => a.stop();
  }, [pelaRolagem, reduzido, visivel, nitidez, scrollYProgress]);

  return (
    <section
      ref={secao}
      id="sobre"
      data-trecho="sobre"
      aria-labelledby="titulo-sobre"
      className="relative jornada:lg:min-h-[160dvh]"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 lg:grid-cols-2 lg:gap-16 jornada:lg:sticky jornada:lg:top-0 jornada:lg:h-dvh jornada:lg:py-10">
        <motion.div ref={moldura} data-alvo-retrato className="mx-auto w-full max-w-[400px]" style={pelaRolagem ? { opacity: surgir } : undefined}>
          <Inclinar className="rounded-card" graus={5}>
            <div className="vidro relative overflow-hidden rounded-card">
              <div
                aria-hidden
                className="absolute inset-0"
                style={{ background: "radial-gradient(circle at 50% 35%, rgb(108 68 217 / 0.55), transparent 70%)" }}
              />
              <FotoPixelada
                src="/imagens/retrato/recorte.webp"
                alt="Foto de Luis Guilherme de Souza, de camisa polo branca, com a mão no queixo, olhando para o lado"
                largura={900}
                altura={900}
                nitidez={nitidez}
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
              sites, landing pages, apps e SaaS. É o que faço na Luguys, minha marca, e no Vitto.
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
