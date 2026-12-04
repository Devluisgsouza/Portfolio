"use client";

import { useEffect, useRef } from "react";

const SIMBOLOS = "!<>-_\\/[]{}=+*^?#01ABCDEFXYZ";

type Props = {
  texto: string;
  className?: string;
  duracao?: number;
  /** No hero: espera o preloader sair (só na primeira visita da sessão). */
  esperarPreloader?: boolean;
};

const DURACAO_PRELOADER = 1250;

/**
 * Texto que se "decodifica": caracteres aleatórios se resolvem no texto final, uma vez,
 * ao entrar na tela. O texto real fica para leitores de tela e buscadores.
 */
export function TextoDecodificado({ texto, className, duracao = 900, esperarPreloader }: Props) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let quadro = 0;
    let espera = 0;
    const preloaderVisivel = esperarPreloader && !document.documentElement.classList.contains("sem-preloader");
    const atraso = preloaderVisivel ? Math.max(0, DURACAO_PRELOADER - performance.now()) : 0;
    const animar = () => {
      const inicio = performance.now();
      // Cada caractere se resolve num momento diferente, da esquerda para a direita.
      const limites = [...texto].map((_, i) => (i / texto.length) * 0.7 + Math.random() * 0.3);
      const passo = (agora: number) => {
        const t = Math.min((agora - inicio) / duracao, 1);
        el.textContent = [...texto]
          .map((c, i) => (c === " " || t >= limites[i]! ? c : SIMBOLOS[Math.floor(Math.random() * SIMBOLOS.length)]))
          .join("");
        if (t < 1) quadro = requestAnimationFrame(passo);
      };
      quadro = requestAnimationFrame(passo);
    };

    const obs = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          espera = window.setTimeout(animar, atraso);
          obs.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      window.clearTimeout(espera);
      cancelAnimationFrame(quadro);
      el.textContent = texto;
    };
  }, [texto, duracao, esperarPreloader]);

  return (
    <span className={`relative ${className ?? ""}`}>
      <span className="sr-only">{texto}</span>
      <span ref={ref} aria-hidden="true">
        {texto}
      </span>
    </span>
  );
}
