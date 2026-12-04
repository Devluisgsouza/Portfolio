"use client";

import { Sparkle } from "@phosphor-icons/react";
import { abrirPrompt } from "./eventos";

export function BotaoPrompt() {
  return (
    <button
      type="button"
      onClick={abrirPrompt}
      className="vidro inline-flex h-11 items-center gap-2 self-start rounded-full px-4 text-sm text-texto-2 transition-colors hover:border-linha-forte hover:text-texto"
    >
      <Sparkle weight="fill" className="size-4 text-lav-300" aria-hidden />
      Navegue perguntando: aperte <kbd className="font-mono text-lav-200">/</kbd>
    </button>
  );
}
