"use client";

import { useEffect, useRef } from "react";

const SVG = "http://www.w3.org/2000/svg";

/**
 * Mapa de deslocamento do vidro líquido, para um retângulo de cantos arredondados: perto da borda,
 * o conteúdo de trás é puxado para dentro, como uma lente grossa; o miolo fica parado, para o texto
 * ter um fundo calmo. R = deslocamento em x, G = em y (128 = parado).
 */
function mapaDeRefracao(largura: number, altura: number, raioCss: number): string {
  const escala = 0.5; // meia resolução basta e é 4x mais rápido
  const w = Math.max(1, Math.round(largura * escala));
  const h = Math.max(1, Math.round(altura * escala));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  const raio = Math.min(raioCss * escala, w / 2, h / 2);
  const chanfro = Math.min(h * 0.42, w * 0.42, 14);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - w / 2;
      const py = y + 0.5 - h / 2;
      // Distância até a borda (d > 0 dentro) e a direção dela.
      const qx = Math.abs(px) - (w / 2 - raio);
      const qy = Math.abs(py) - (h / 2 - raio);
      let nx = 0;
      let ny = 0;
      let d: number;
      if (qx > 0 && qy > 0) {
        const c = Math.hypot(qx, qy) || 0.0001;
        d = raio - c;
        nx = (qx / c) * Math.sign(px);
        ny = (qy / c) * Math.sign(py);
      } else if (qx > qy) {
        d = raio - qx;
        nx = Math.sign(px);
      } else {
        d = raio - qy;
        ny = Math.sign(py);
      }
      let forca = 0;
      if (d > 0 && d < chanfro) {
        const t = 1 - d / chanfro;
        forca = t * t * (3 - 2 * t);
      }
      const i = (y * w + x) * 4;
      img.data[i] = 128 + nx * forca * 127;
      img.data[i + 1] = 128 + ny * forca * 127;
      img.data[i + 2] = 128;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL();
}

function criar(nome: string, atributos: Record<string, string | number>) {
  const el = document.createElementNS(SVG, nome);
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, String(v));
  return el;
}

/**
 * Liga a refração em todo `.vidro` da página (cabeçalho, cards e botões de vidro).
 * Um componente só, montado uma vez: cada vidro recebe um filtro do tamanho dele quando chega perto da tela.
 *
 * Só no computador e no Chromium, o único que aplica filtro SVG no backdrop-filter. Nos outros, o CSS
 * de `.vidro` já entrega o vidro fosco; no celular não há desfoque, porque o 3D atrás é redesenhado a cada quadro.
 */
export function LentesVidro() {
  const defs = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = defs.current;
    if (!svg || !CSS.supports("backdrop-filter", "url(#x)") || !("userAgentData" in navigator)) return;
    const computador = matchMedia("(min-width: 64rem) and (hover: hover)");
    let desligar: (() => void) | null = null;

    const ligar = () => {
      const vidros = Array.from(document.querySelectorAll<HTMLElement>(".vidro:not([data-sem-lente])"));
      const feitos = new Map<HTMLElement, { filtro: Element; w: number; h: number }>();

      const moldar = (el: HTMLElement) => {
        // offset*: tamanho de layout, sem a inclinação nem a animação de entrada.
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const antes = feitos.get(el);
        if (!w || !h || (antes && antes.w === w && antes.h === h)) return;
        const id = `lente-${vidros.indexOf(el)}`;
        const raio = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
        const area = { x: 0, y: 0, width: w, height: h };
        const filtro = criar("filter", { id, ...area, filterUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" });
        filtro.append(
          criar("feImage", { href: mapaDeRefracao(w, h, raio), ...area, result: "mapa", preserveAspectRatio: "none" }),
          criar("feDisplacementMap", { in: "SourceGraphic", in2: "mapa", scale: 36, xChannelSelector: "R", yChannelSelector: "G" }),
        );
        antes?.filtro.remove();
        svg.append(filtro);
        feitos.set(el, { filtro, w, h });
        el.style.backdropFilter = `blur(var(--vidro-desfoque)) url(#${id}) saturate(1.6)`;
      };

      const ro = new ResizeObserver((es) => es.forEach((e) => moldar(e.target as HTMLElement)));
      const io = new IntersectionObserver(
        (es) => {
          for (const e of es) {
            if (!e.isIntersecting) continue;
            io.unobserve(e.target);
            ro.observe(e.target); // dispara já na primeira observação
          }
        },
        { rootMargin: "50% 0px" },
      );
      vidros.forEach((v) => io.observe(v));

      return () => {
        io.disconnect();
        ro.disconnect();
        feitos.forEach(({ filtro }, el) => {
          filtro.remove();
          el.style.backdropFilter = "";
        });
      };
    };

    const avaliar = () => {
      desligar?.();
      desligar = computador.matches ? ligar() : null;
    };
    avaliar();
    computador.addEventListener("change", avaliar);
    return () => {
      computador.removeEventListener("change", avaliar);
      desligar?.();
    };
  }, []);

  return <svg ref={defs} aria-hidden="true" width="0" height="0" className="absolute" />;
}
