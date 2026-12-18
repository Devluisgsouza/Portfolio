"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/**
 * Mapa de deslocamento do "vidro líquido": perto da borda da pílula, o
 * conteúdo de trás é puxado para dentro (refração), como uma lente grossa.
 * R = deslocamento em x, G = em y (128 = parado). Mesmo componente do
 * cabeçalho do site da Luguys.
 */
function mapaDeRefracao(largura: number, altura: number): string {
  const escala = 0.5; // meia resolução basta e é 4x mais rápido
  const w = Math.max(1, Math.round(largura * escala));
  const h = Math.max(1, Math.round(altura * escala));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const raio = h / 2;
  const chanfro = Math.min(h * 0.42, 16);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const cx = Math.min(Math.max(x + 0.5, raio), w - raio);
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - h / 2;
      const distCentro = Math.hypot(dx, dy) || 0.0001;
      const d = raio - distCentro; // > 0 dentro
      let r = 128;
      let g = 128;
      if (d > 0 && d < chanfro) {
        const t = 1 - d / chanfro;
        const forca = t * t * (3 - 2 * t);
        r = 128 + (dx / distCentro) * forca * 127;
        g = 128 + (dy / distCentro) * forca * 127;
      }
      const i = (y * w + x) * 4;
      img.data[i] = r;
      img.data[i + 1] = g;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

/**
 * Pílula de vidro líquido. A refração (filtro SVG no backdrop) só liga no
 * computador e no Chromium, o único que aplica filtro SVG no backdrop-filter.
 * No celular não há desfoque nenhum: o canvas 3D atrás é redesenhado a cada
 * quadro e o desfoque teria de ser refeito junto (regra de rolagem do projeto).
 */
export function VidroLiquido({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const idFiltro = `vidro-${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [mapa, setMapa] = useState<{ url: string; w: number; h: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const computador = matchMedia("(min-width: 64rem) and (hover: hover)");
    const suporta = CSS.supports("backdrop-filter", `url(#${idFiltro})`) && "userAgentData" in navigator;
    if (!suporta) return;
    let ro: ResizeObserver | null = null;
    const ligar = () => {
      ro?.disconnect();
      ro = null;
      if (!computador.matches) return setMapa(null);
      const atualizar = () => {
        const r = el.getBoundingClientRect();
        setMapa({ url: mapaDeRefracao(r.width, r.height), w: r.width, h: r.height });
      };
      atualizar();
      ro = new ResizeObserver(atualizar);
      ro.observe(el);
    };
    ligar();
    computador.addEventListener("change", ligar);
    return () => {
      ro?.disconnect();
      computador.removeEventListener("change", ligar);
    };
  }, [idFiltro]);

  return (
    <>
      {mapa ? (
        <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute" }}>
          <filter id={idFiltro} x="0" y="0" width={mapa.w} height={mapa.h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={mapa.url} x="0" y="0" width={mapa.w} height={mapa.h} result="mapa" preserveAspectRatio="none" />
            <feDisplacementMap in="SourceGraphic" in2="mapa" scale="38" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      ) : null}
      <div
        ref={ref}
        className={className}
        data-refracao={mapa ? "" : undefined}
        style={mapa ? { backdropFilter: `blur(2px) url(#${idFiltro}) saturate(1.7) brightness(1.08)` } : undefined}
      >
        {children}
      </div>
    </>
  );
}
