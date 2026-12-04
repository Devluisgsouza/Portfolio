import type { ReactNode } from "react";
import { Magnetico } from "../efeitos/Magnetico";

type Props = {
  href: string;
  children: ReactNode;
  variante?: "primario" | "fantasma";
  externo?: boolean;
  className?: string;
};

const estilos = {
  primario:
    "bg-lav-500 text-fundo shadow-brilho hover:bg-lav-300 [@media(hover:hover)]:hover:shadow-[0_0_0_1px_rgb(188_166_255/0.6),0_10px_50px_-6px_rgb(150_113_246/0.7)]",
  fantasma: "vidro text-texto [@media(hover:hover)]:hover:border-linha-forte [@media(hover:hover)]:hover:bg-lav-50/10",
};

/** Botão em forma de link, magnético com mouse. Pílula, como todo elemento clicável do site. */
export function Botao({ href, children, variante = "primario", externo, className }: Props) {
  return (
    <Magnetico>
      <a
        href={href}
        {...(externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className={`inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-semibold whitespace-nowrap transition-[background-color,box-shadow,border-color,transform] duration-300 active:scale-[0.97] ${estilos[variante]} ${className ?? ""}`}
      >
        {children}
      </a>
    </Magnetico>
  );
}
