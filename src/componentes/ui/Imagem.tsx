import type { Imagem as TipoImagem } from "@/conteudo/tipos";

type Props = {
  imagem: TipoImagem;
  /** Atributo sizes do srcset, ex.: "(min-width: 1024px) 50vw, 100vw". */
  tamanhos?: string;
  className?: string;
  prioridade?: boolean;
};

/**
 * Imagem com srcset em WebP. O site é exportado estático (sem otimizador do Next),
 * então as larguras já saem prontas de `pnpm assets:projetos`.
 */
export function Imagem({ imagem, tamanhos = "100vw", className, prioridade }: Props) {
  const srcset = imagem.larguras.map((w) => `${imagem.base}-${w}.webp ${w}w`).join(", ");
  const maior = imagem.larguras[imagem.larguras.length - 1];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- export estático com srcset próprio
    <img
      src={`${imagem.base}-${maior}.webp`}
      srcSet={srcset}
      sizes={tamanhos}
      alt={imagem.alt}
      width={imagem.largura}
      height={imagem.altura}
      loading={prioridade ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
