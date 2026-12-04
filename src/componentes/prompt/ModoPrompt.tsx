"use client";

import { ArrowUp, Sparkle } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { email } from "@/conteudo/contato";
import { pausarRolagem, rolarPara } from "../efeitos/rolagem";
import { abrirProjeto, EVENTO_ABRIR_PROMPT, EVENTO_SUDO } from "./eventos";
import { interpretar, SUGESTOES, type Acao } from "./interpretar";

type Mensagem = { id: number; autor: "voce" | "site"; texto: string };

const BOAS_VINDAS = "Oi! Pergunte sobre os projetos, o processo, as tecnologias ou como falar comigo. Eu levo você até lá.";

/** Digitação da resposta, caractere por caractere (instantânea com "reduzir movimento"). */
function useDigitacao() {
  const [texto, setTexto] = useState("");
  const quadro = useRef(0);
  const digitar = useCallback((alvo: string) => {
    cancelAnimationFrame(quadro.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTexto(alvo);
      return Promise.resolve();
    }
    return new Promise<void>((resolver) => {
      const inicio = performance.now();
      const passo = (agora: number) => {
        const n = Math.min(alvo.length, Math.floor((agora - inicio) / 14));
        setTexto(alvo.slice(0, n));
        if (n < alvo.length) quadro.current = requestAnimationFrame(passo);
        else resolver();
      };
      quadro.current = requestAnimationFrame(passo);
    });
  }, []);
  useEffect(() => () => cancelAnimationFrame(quadro.current), []);
  return { texto, digitar, limpar: () => setTexto("") };
}

/**
 * Modo prompt: Ctrl+K, ⌘K ou "/" abre uma caixa no estilo de um chat de IA.
 * O pedido é interpretado no navegador e o site responde e navega sozinho.
 */
export function ModoPrompt() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [entrada, setEntrada] = useState("");
  const [historico, setHistorico] = useState<Mensagem[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const { texto: digitando, digitar, limpar } = useDigitacao();
  const proximoId = useRef(0);

  const abrir = useCallback(() => {
    const d = dialogo.current;
    if (!d || d.open) return;
    d.showModal();
    pausarRolagem(true);
    campo.current?.focus();
  }, []);

  useEffect(() => {
    const atalho = (e: KeyboardEvent) => {
      const alvo = e.target as HTMLElement;
      const digitandoEmCampo = alvo.closest("input, textarea, [contenteditable='true']");
      if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        abrir();
      } else if (e.key === "/" && !digitandoEmCampo) {
        e.preventDefault();
        abrir();
      }
    };
    window.addEventListener("keydown", atalho);
    window.addEventListener(EVENTO_ABRIR_PROMPT, abrir);
    return () => {
      window.removeEventListener("keydown", atalho);
      window.removeEventListener(EVENTO_ABRIR_PROMPT, abrir);
    };
  }, [abrir]);

  const executar = (acao: Acao) => {
    if (acao.tipo === "nenhuma") return;
    if (acao.tipo === "copiar-email") {
      void navigator.clipboard?.writeText(email).catch(() => {});
      return;
    }
    dialogo.current?.close();
    // Espera o painel fechar antes de rolar.
    window.setTimeout(() => {
      if (acao.tipo === "rolar") rolarPara(acao.alvo);
      if (acao.tipo === "abrir-projeto") abrirProjeto(acao.slug);
      if (acao.tipo === "sudo") {
        rolarPara("inicio");
        window.dispatchEvent(new Event(EVENTO_SUDO));
      }
    }, 120);
  };

  const enviar = async (pedido: string) => {
    const limpo = pedido.trim();
    if (!limpo || ocupado) return;
    setOcupado(true);
    setEntrada("");
    const resposta = interpretar(limpo);
    setHistorico((h) => [...h.slice(-6), { id: proximoId.current++, autor: "voce", texto: limpo }]);
    await digitar(resposta.texto);
    setHistorico((h) => [...h, { id: proximoId.current++, autor: "site", texto: resposta.texto }]);
    limpar();
    setOcupado(false);
    if (resposta.acao.tipo !== "nenhuma" && resposta.acao.tipo !== "copiar-email") {
      window.setTimeout(() => executar(resposta.acao), 450);
    } else {
      executar(resposta.acao);
    }
  };

  const aoEnviar = (e: FormEvent) => {
    e.preventDefault();
    void enviar(entrada);
  };

  return (
    <dialog
      ref={dialogo}
      onClose={() => pausarRolagem(false)}
      onClick={(e) => e.target === e.currentTarget && dialogo.current?.close()}
      aria-labelledby="prompt-titulo"
      className="mx-auto mt-[12vh] w-[calc(100%-1.5rem)] max-w-none overflow-hidden rounded-card border border-linha-forte bg-superficie/95 p-0 text-texto shadow-brilho-suave backdrop:bg-transparent sm:w-[min(640px,calc(100%-3rem))]"
    >
      <div className="flex max-h-[76dvh] flex-col">
        <div className="flex items-center gap-2 border-b border-linha px-5 py-3.5">
          <Sparkle weight="fill" className="size-4 text-lav-300" aria-hidden />
          <h2 id="prompt-titulo" className="font-mono text-xs text-texto-2">
            Modo prompt · pergunte e eu navego
          </h2>
          <kbd className="ml-auto rounded-full bg-lav-50/10 px-2 py-0.5 font-mono text-[11px] text-texto-2">Esc</kbd>
        </div>

        <div data-lenis-prevent role="log" aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-5">
          <Balao autor="site" texto={BOAS_VINDAS} />
          {historico.map((m) => (
            <Balao key={m.id} autor={m.autor} texto={m.texto} />
          ))}
          {ocupado && digitando && (
            <div aria-hidden>
              <Balao autor="site" texto={digitando} cursor />
            </div>
          )}
        </div>

        {historico.length === 0 && (
          <ul className="flex flex-wrap gap-2 px-5 pb-4" aria-label="Sugestões">
            {SUGESTOES.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => void enviar(s)}
                  className="rounded-full border border-linha px-3 py-1.5 text-[13px] text-texto-2 transition-colors hover:border-lav-300 hover:text-texto"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={aoEnviar} className="flex items-center gap-2 border-t border-linha p-3">
          <label htmlFor="prompt-campo" className="sr-only">
            O que você quer ver?
          </label>
          <span aria-hidden className="pl-2 font-mono text-lav-300">
            &gt;
          </span>
          <input
            ref={campo}
            id="prompt-campo"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            placeholder="Ex.: me mostra o Vitto"
            className="h-11 min-w-0 flex-1 bg-transparent font-mono text-[15px] text-texto outline-none placeholder:text-texto-3"
          />
          <button
            type="submit"
            disabled={ocupado || !entrada.trim()}
            aria-label="Enviar"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-lav-500 text-fundo transition-colors hover:bg-lav-300 disabled:bg-lav-50/10 disabled:text-texto-3"
          >
            <ArrowUp weight="bold" className="size-5" />
          </button>
        </form>
      </div>
    </dialog>
  );
}

function Balao({ autor, texto, cursor }: { autor: "voce" | "site"; texto: string; cursor?: boolean }) {
  const site = autor === "site";
  return (
    <div className={`flex ${site ? "justify-start" : "justify-end"}`}>
      <p
        className={`relative max-w-[85%] rounded-interno px-4 py-2.5 text-[15px] leading-relaxed [overflow-wrap:anywhere] ${
          site ? "bg-lav-50/5 text-texto" : "bg-lav-500 text-fundo"
        }`}
      >
        <span className="sr-only">{site ? "Site: " : "Você: "}</span>
        {texto}
        {cursor && <span aria-hidden className="ml-0.5 inline-block h-4 w-1.5 animate-piscar bg-lav-300 align-middle" />}
      </p>
    </div>
  );
}
