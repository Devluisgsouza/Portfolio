"use client";

import { List, Sparkle, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { abrirPrompt } from "../prompt/eventos";

export const LINKS = [
  { href: "#projetos", rotulo: "Projetos" },
  { href: "#processo", rotulo: "Processo" },
  { href: "#habilidades", rotulo: "Habilidades" },
  { href: "#sobre", rotulo: "Sobre" },
  { href: "#contato", rotulo: "Contato" },
];

/** Cabeçalho em pílula de vidro, fixo no topo. No celular, menu em folha. */
export function Navegacao() {
  const [aberto, setAberto] = useState(false);
  const atalho = useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"),
    () => "Ctrl K",
  );

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);

  return (
    <header className="fixed inset-x-0 top-3 px-3 sm:top-4" style={{ zIndex: "var(--z-cabecalho)" }}>
      <nav
        aria-label="Principal"
        className="vidro mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full pr-2 pl-5"
      >
        <a href="#inicio" className="font-titulo text-[17px] font-extrabold tracking-tight">
          Luis Souza<span className="text-lav-500">.</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-3 py-2 text-sm text-texto-2 transition-colors hover:bg-lav-50/5 hover:text-texto"
              >
                {l.rotulo}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={abrirPrompt}
            className="group inline-flex h-10 items-center gap-2 rounded-full border border-linha bg-lav-50/5 pr-2 pl-3.5 text-sm text-texto-2 transition-colors hover:border-linha-forte hover:text-texto"
          >
            <Sparkle weight="fill" className="size-4 text-lav-300" aria-hidden />
            <span className="hidden sm:inline">Pergunte ao site</span>
            <span className="sm:hidden">Perguntar</span>
            <kbd className="hidden rounded-full bg-lav-50/10 px-2 py-0.5 font-mono text-[11px] text-texto-2 lg:inline">{atalho}</kbd>
          </button>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full text-texto md:hidden"
            aria-expanded={aberto}
            aria-controls="menu-celular"
            aria-label={aberto ? "Fechar menu" : "Abrir menu"}
            onClick={() => setAberto((v) => !v)}
          >
            {aberto ? <X className="size-5" /> : <List className="size-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {aberto && (
          <motion.div
            id="menu-celular"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="vidro mx-auto mt-2 max-w-6xl rounded-card p-2 md:hidden"
          >
            <ul>
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setAberto(false)}
                    className="block rounded-interno px-4 py-3.5 font-titulo text-xl font-bold active:bg-lav-50/10"
                  >
                    {l.rotulo}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
