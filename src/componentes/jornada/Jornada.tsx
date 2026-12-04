"use client";

import { useEffect, useRef } from "react";
import { abrirProjeto, EVENTO_HABILIDADE, EVENTO_SUDO } from "../prompt/eventos";
import type { Cena } from "./cena";
import { indiceDe } from "./estacoes";
import { condicoesDoNavegador, escolherNivel } from "./nivel";
import { progressoGlobal } from "./trilho";

const CLICAVEIS = "a, button, input, textarea, select, label, summary, dialog, [role='button'], [role='tab']";

/**
 * Monta a jornada 3D atrás da página.
 * - Decide o nível (completo, leve ou sem 3D) e cuida das classes `jornada` e `jornada-ativa` no <html>.
 * - Carrega a cena quando o navegador fica ocioso.
 * - A cada quadro, a cena pergunta aqui em que trecho (`data-trecho`) e em que ponto dele o visitante está.
 * - Em falha (sem WebGL, aparelho lento, contexto perdido), desliga tudo e o site segue com imagens.
 */
export function Jornada() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = canvas.current;
    const nivel = escolherNivel(condicoesDoNavegador());
    if (nivel === "sem-3d" || !el) {
      html.classList.remove("jornada", "jornada-ativa");
      return;
    }
    html.classList.add("jornada");

    // Trechos da página, na ordem das estações. Recoletados se a página mudar de tamanho.
    let trechos: { el: HTMLElement; indice: number }[] = [];
    const coletar = () => {
      trechos = Array.from(document.querySelectorAll<HTMLElement>("[data-trecho]"))
        .map((t) => ({ el: t, indice: indiceDe(t.dataset.trecho ?? "") }))
        .filter((t) => t.indice >= 0);
    };
    coletar();
    const medir = () =>
      progressoGlobal(
        trechos.map((t) => {
          const r = t.el.getBoundingClientRect();
          return { indice: t.indice, topo: r.top, altura: r.height };
        }),
        window.innerHeight / 2,
      );
    // Foto do Sobre na posição de repouso: o bloco preso (sticky) fica no topo da tela,
    // então basta a posição dela dentro do bloco. Sem bloco preso (telas menores), nada.
    const alvoRetrato = () => {
      const foto = document.querySelector<HTMLElement>("[data-alvo-retrato]");
      const bloco = foto?.closest<HTMLElement>("[data-bloco-fixo]");
      if (!foto || !bloco || getComputedStyle(bloco).position !== "sticky") return null;
      const f = foto.getBoundingClientRect();
      const b = bloco.getBoundingClientRect();
      return { x: f.left, y: f.top - b.top, largura: f.width, altura: f.height };
    };
    const ro = new ResizeObserver(coletar);
    ro.observe(document.body);

    let cena: Cena | null = null;
    let cancelado = false;

    const desligar = () => {
      cena?.destruir();
      cena = null;
      html.classList.remove("jornada", "jornada-ativa", "sobre-tela");
    };

    const carregar = () =>
      import("./cena")
        .then(({ criarCena }) =>
          criarCena(el, {
            nivel,
            medir,
            aoPrimeiroQuadro: () => html.classList.add("jornada-ativa"),
            aoFalhar: () => desligar(),
            alvoRetrato,
          }),
        )
        .then((c) => {
          if (cancelado) return c.destruir();
          cena = c;
        })
        .catch(() => desligar());

    const ocioso = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 300));
    const espera = ocioso(() => void carregar(), { timeout: 1500 });

    const aoSudo = () => cena?.sudo();
    const aoHabilidade = (e: Event) => cena?.focarAglomerado((e as CustomEvent<number>).detail);

    // Clicar numa tela 3D abre os detalhes do projeto (atalho; o botão no card é o caminho principal).
    const aoClicar = (e: MouseEvent) => {
      if (!cena || e.button !== 0 || (e.target as HTMLElement).closest(CLICAVEIS)) return;
      const slug = cena.telaEm(e.clientX, e.clientY);
      if (slug && slug !== "vitto") abrirProjeto(slug);
    };
    let pendente = false;
    const aoMover = (e: PointerEvent) => {
      if (pendente || e.pointerType !== "mouse") return;
      pendente = true;
      requestAnimationFrame(() => {
        pendente = false;
        const alvoClicavel = (e.target as HTMLElement | null)?.closest?.(CLICAVEIS);
        const slug = !alvoClicavel && cena ? cena.telaEm(e.clientX, e.clientY) : null;
        html.classList.toggle("sobre-tela", Boolean(slug && slug !== "vitto"));
      });
    };

    window.addEventListener(EVENTO_SUDO, aoSudo);
    window.addEventListener(EVENTO_HABILIDADE, aoHabilidade);
    document.addEventListener("click", aoClicar);
    window.addEventListener("pointermove", aoMover, { passive: true });

    return () => {
      cancelado = true;
      if (window.cancelIdleCallback && typeof espera === "number") window.cancelIdleCallback(espera);
      ro.disconnect();
      window.removeEventListener(EVENTO_SUDO, aoSudo);
      window.removeEventListener(EVENTO_HABILIDADE, aoHabilidade);
      document.removeEventListener("click", aoClicar);
      window.removeEventListener("pointermove", aoMover);
      desligar();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 h-lvh w-full opacity-0 transition-opacity duration-1000 [.jornada-ativa_&]:opacity-100"
      style={{ zIndex: "var(--z-ambiente)" }}
    />
  );
}
