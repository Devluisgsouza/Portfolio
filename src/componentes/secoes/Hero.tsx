import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { perfil } from "@/conteudo/perfil";
import { TextoDecodificado } from "../efeitos/TextoDecodificado";
import { Botao } from "../ui/Botao";

export function Hero() {
  return (
    <section id="inicio" data-trecho="inicio" aria-labelledby="titulo-inicio" className="relative mx-auto grid min-h-[100dvh] max-w-6xl items-center gap-6 px-5 pt-24 pb-12 lg:grid-cols-[1.25fr_1fr] lg:gap-4 lg:pt-20">
      <div className="veu relative order-2 lg:order-1">
        {perfil.disponivel && (
          <p className="vidro inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 font-mono text-xs text-lav-200">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-lav-300 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-lav-300" />
            </span>
            Disponível para novos projetos
          </p>
        )}

        <h1 id="titulo-inicio" className="mt-6 font-titulo text-[clamp(2rem,4.3vw,3.4rem)] leading-[1] text-balance font-extrabold tracking-[-0.035em]">
          <TextoDecodificado texto={perfil.nome} duracao={1100} esperarPreloader />
        </h1>

        <p className="texto-luz mt-4 font-titulo text-[clamp(1.25rem,2.3vw,1.8rem)] font-bold tracking-tight">
          {perfil.especialidade}
        </p>

        <p className="mt-5 max-w-[46ch] text-lg leading-relaxed text-texto-2">{perfil.frase}</p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <Botao href="#luguys">
            Ver projetos <ArrowDown weight="bold" className="size-4" aria-hidden />
          </Botao>
          <Botao href="#contato" variante="fantasma">
            Falar comigo <ArrowUpRight weight="bold" className="size-4" aria-hidden />
          </Botao>
        </div>
      </div>

      <div className="relative order-1 mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:order-2 lg:max-w-[560px]">
        {/* O retrato estático pinta primeiro. Quando a cena 3D assume, ele some e o retrato
            em partículas aparece no mesmo lugar, pronto para virar a rede. */}
        <div className="relative aspect-square w-full transition-opacity duration-1000 jornada-ativa:opacity-0">
          <div
            aria-hidden
            className="absolute inset-[8%] rounded-full"
            style={{ background: "radial-gradient(circle at 55% 45%, rgb(108 68 217 / 0.45), transparent 65%)" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- export estático; a imagem já é WebP otimizado */}
          <img
            src="/imagens/retrato/pontos.webp"
            alt="Retrato de Luis Guilherme de Souza desenhado em pontos de luz lilás, com a mão no queixo, pensativo"
            width={900}
            height={900}
            fetchPriority="high"
            className="relative size-full object-contain"
          />
        </div>
      </div>
    </section>
  );
}
