import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { luguys, passosLuguys, urlDemonstracoes } from "@/conteudo/projetos";
import { Magnetico } from "../efeitos/Magnetico";
import { Revelar } from "../efeitos/Revelar";
import { TextoDecodificado } from "../efeitos/TextoDecodificado";
import { Deslizante } from "../jornada/Deslizante";
import { SEM_SUBIR } from "../jornada/deslize";
import { Imagem } from "../ui/Imagem";

const BOTAO =
  "inline-flex h-12 items-center gap-2 rounded-full px-6 font-semibold whitespace-nowrap transition-colors active:scale-[0.97]";

/**
 * Case da Luguys: a maior parada da jornada. Cada passo é um trecho (`data-trecho`):
 * a câmera orbita o nó da Luguys e a tela 3D troca o print enquanto o card do passo passa.
 * Em tela estreita, os cards atravessam da direita para a esquerda (`Deslizante`).
 * Sem 3D, cada card traz o próprio print.
 */
export function CaseLuguys() {
  const ultimo = passosLuguys.length - 1;
  return (
    <section aria-labelledby="titulo-luguys" className="relative">
      {passosLuguys.map((p, k) => (
        <div
          key={p.id}
          id={k === 0 ? luguys.slug : `${luguys.slug}-${p.id}`}
          data-trecho={`${luguys.slug}-${p.id}`}
          // Tela estreita: o menu pousa no título, antes de o primeiro card entrar.
          data-pouso-estreito={k === 0 ? 0.26 : undefined}
          className={`relative mx-auto flex max-w-6xl flex-col justify-center px-5 py-12 jornada:min-h-[100dvh] estreita:jornada:min-h-0 estreita:jornada:py-0 ${
            k === 0 ? "pt-24 jornada:min-h-[125dvh]" : ""
          } ${k === ultimo ? "jornada:min-h-[125dvh]" : ""}`}
        >
          {k === 0 && (
            <div className="mb-8 estreita:jornada:mb-0 estreita:jornada:flex estreita:jornada:min-h-[80dvh] estreita:jornada:items-end">
              <Revelar className="veu max-w-[52ch]">
                <p className="font-mono text-sm text-lav-300">Projeto principal · {luguys.tipo}</p>
                {/* Geist, e não Syne: na Syne a cauda do "g" termina reta e o nome parece cortado. */}
                <h2
                  id="titulo-luguys"
                  className="mt-3 font-sans text-[clamp(3.75rem,10vw,8rem)] leading-[1.1] font-extrabold tracking-[-0.05em]"
                >
                  <TextoDecodificado texto={luguys.nome} />
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-texto-2">{luguys.oQueE}</p>
              </Revelar>
            </div>
          )}

          <Deslizante>
            <Revelar className={`vidro w-full rounded-card p-6 sm:p-7 lg:max-w-[460px] ${SEM_SUBIR}`}>
              <p className="font-mono text-xs text-lav-300" aria-hidden>
                {String(k + 1).padStart(2, "0")} / {String(passosLuguys.length).padStart(2, "0")}
              </p>
              <h3 className="mt-2 font-titulo text-2xl font-bold tracking-tight">{p.titulo}</h3>
              <p className="mt-3 leading-relaxed text-texto-2">{p.texto}</p>

              {p.id === "ia" && (
                <ul className="mt-5 flex flex-wrap gap-2" aria-label="Tecnologias da Luguys">
                  {luguys.tecnologias.map((t) => (
                    <li key={t} className="rounded-full border border-linha bg-lav-50/5 px-3 py-1 font-mono text-xs text-lav-200">
                      {t}
                    </li>
                  ))}
                </ul>
              )}

              {k === ultimo && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <Magnetico>
                    <a
                      href={urlDemonstracoes}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${BOTAO} bg-lav-500 text-fundo shadow-brilho hover:bg-lav-300`}
                    >
                      Ver demonstrações <ArrowUpRight weight="bold" className="size-4" aria-hidden />
                    </a>
                  </Magnetico>
                  <a
                    href={luguys.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${BOTAO} border border-linha-forte text-texto hover:border-lav-300 hover:bg-lav-50/5`}
                  >
                    Site da Luguys
                  </a>
                </div>
              )}

              <div className="mt-5 overflow-hidden rounded-interno border border-linha jornada:hidden">
                <Imagem
                  imagem={p.imagem}
                  tamanhos="(min-width: 1024px) 460px, 100vw"
                  className={p.imagem.largura < 600 ? "mx-auto max-h-[70vh] w-auto" : "w-full"}
                />
              </div>
            </Revelar>
          </Deslizante>
        </div>
      ))}
    </section>
  );
}
