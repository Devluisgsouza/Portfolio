import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { passosVitto, vitto } from "@/conteudo/projetos";
import { Magnetico } from "../efeitos/Magnetico";
import { Revelar } from "../efeitos/Revelar";
import { TextoDecodificado } from "../efeitos/TextoDecodificado";
import { Imagem } from "../ui/Imagem";

/**
 * Case do Vitto: a maior parada da jornada. Cada passo é um trecho (`data-trecho`):
 * a câmera orbita o nó do Vitto e a tela 3D troca o print enquanto o card do passo passa.
 * Sem 3D, cada card traz o próprio print.
 */
export function CaseVitto() {
  const ultimo = passosVitto.length - 1;
  return (
    <section aria-labelledby="titulo-vitto" className="relative">
      {passosVitto.map((p, k) => (
        <div
          key={p.id}
          id={k === 0 ? "vitto" : `vitto-${p.id}`}
          data-trecho={`vitto-${p.id}`}
          className={`relative mx-auto flex max-w-6xl flex-col justify-center px-5 py-12 jornada:min-h-[100dvh] estreita:jornada:justify-end ${
            k === 0 ? "pt-24 jornada:min-h-[125dvh]" : ""
          } ${k === ultimo ? "jornada:min-h-[125dvh]" : ""}`}
        >
          {k === 0 && (
            <Revelar className="veu mb-8 max-w-[52ch]">
              <p className="font-mono text-sm text-lav-300">Projeto principal · SaaS em produção</p>
              <h2
                id="titulo-vitto"
                className="mt-3 font-titulo text-[clamp(3rem,9vw,7rem)] leading-[0.9] font-extrabold tracking-[-0.04em]"
              >
                <TextoDecodificado texto={vitto.nome} />
              </h2>
              <p className="mt-5 text-lg leading-relaxed text-texto-2">{vitto.oQueE}</p>
            </Revelar>
          )}

          <Revelar className="vidro w-full rounded-card p-6 sm:p-7 lg:max-w-[460px]">
            <p className="font-mono text-xs text-lav-300" aria-hidden>
              {String(k + 1).padStart(2, "0")} / {String(passosVitto.length).padStart(2, "0")}
            </p>
            <h3 className="mt-2 font-titulo text-2xl font-bold tracking-tight">{p.titulo}</h3>
            <p className="mt-3 leading-relaxed text-texto-2">{p.texto}</p>
            <div className="mt-5 overflow-hidden rounded-interno border border-linha jornada:hidden">
              <Imagem
                imagem={p.imagem}
                tamanhos="(min-width: 1024px) 460px, 100vw"
                className={p.imagem.largura < 600 ? "mx-auto max-h-[70vh] w-auto" : "w-full"}
              />
            </div>
          </Revelar>

          {k === ultimo && (
            <Revelar className="vidro mt-4 w-full rounded-card p-6 sm:p-7 lg:max-w-[460px]">
              <h3 className="font-titulo text-xl font-bold">Construído com</h3>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tecnologias do Vitto">
                {vitto.tecnologias.map((t) => (
                  <li key={t} className="rounded-full border border-linha bg-lav-50/5 px-3 py-1 font-mono text-xs text-lav-200">
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
              <Magnetico>
                <a
                  href={vitto.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="abrir ↗"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-lav-500 px-6 font-semibold whitespace-nowrap text-fundo shadow-brilho transition-colors hover:bg-lav-300 active:scale-[0.97]"
                >
                  Ver o Vitto no ar <ArrowUpRight weight="bold" className="size-4" aria-hidden />
                </a>
              </Magnetico>
              </div>
            </Revelar>
          )}
        </div>
      ))}
    </section>
  );
}
