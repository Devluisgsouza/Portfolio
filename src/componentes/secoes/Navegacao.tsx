"use client";

import { ArrowUpRight, List, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { VidroLiquido } from "../efeitos/VidroLiquido";

export const LINKS = [
  { href: "#luguys", rotulo: "Luguys" },
  { href: "#vitto", rotulo: "Vitto" },
  { href: "#processo", rotulo: "Processo" },
  { href: "#habilidades", rotulo: "Habilidades" },
  { href: "#sobre", rotulo: "Sobre" },
  { href: "#contato", rotulo: "Contato" },
];

/** Cabeçalho em pílula de vidro líquido, fixo no topo. No celular, menu em folha. */
export function Navegacao() {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    const fechar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", fechar);
    return () => window.removeEventListener("keydown", fechar);
  }, [aberto]);

  return (
    <header className="fixed inset-x-0 top-3 px-3 sm:top-4" style={{ zIndex: "var(--z-cabecalho)" }}>
      <nav aria-label="Principal" className="mx-auto max-w-6xl">
        <VidroLiquido className="vidro-liquido flex h-14 items-center justify-between gap-4 rounded-full pr-2 pl-5">
        <a href="#inicio" className="font-titulo text-[17px] font-extrabold tracking-tight">
          Luis Souza<span className="text-lav-500">.</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-3 py-2 text-sm text-texto transition-colors hover:bg-lav-50/10"
              >
                {l.rotulo}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href="#contato"
            className="hidden h-10 items-center gap-1.5 rounded-full bg-lav-50/10 px-4 text-sm font-medium text-texto transition-colors hover:bg-lav-50/15 sm:inline-flex"
          >
            Falar comigo <ArrowUpRight weight="bold" className="size-3.5" aria-hidden />
          </a>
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
        </VidroLiquido>
      </nav>

      <AnimatePresence>
        {aberto && (
          <motion.div
            id="menu-celular"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="vidro-liquido mx-auto mt-2 max-w-6xl rounded-card p-2 md:hidden"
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
