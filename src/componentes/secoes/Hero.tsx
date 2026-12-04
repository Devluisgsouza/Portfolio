import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { perfil } from "@/conteudo/perfil";
import { TextoDecodificado } from "../efeitos/TextoDecodificado";
import { RetratoParticulas } from "../hero/RetratoParticulas";
import { Botao } from "../ui/Botao";

export function Hero() {
  return (
    <section id="inicio" aria-labelledby="titulo-inicio" className="relative mx-auto grid min-h-[100dvh] max-w-6xl items-center gap-6 px-5 pt-24 pb-12 lg:grid-cols-[1.25fr_1fr] lg:gap-4 lg:pt-20">
      <div className="relative order-2 lg:order-1">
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
          <Botao href="#vitto">
            Ver projetos <ArrowDown weight="bold" className="size-4" aria-hidden />
          </Botao>
          <Botao href="#contato" variante="fantasma">
            Falar comigo <ArrowUpRight weight="bold" className="size-4" aria-hidden />
          </Botao>
        </div>
      </div>

      <div className="relative order-1 mx-auto w-full max-w-[300px] sm:max-w-[380px] lg:order-2 lg:max-w-[560px]">
        <RetratoParticulas />
      </div>
    </section>
  );
}
