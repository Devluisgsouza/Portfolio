"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useRef, type FocusEvent, type ReactNode } from "react";
import { useTelaEstreita } from "../efeitos/preferencias";
import { deslocamento } from "./deslize";
import { useJornada } from "./useJornada";

type Props = {
  children: ReactNode;
  /** Altura de rolagem do passo na tela estreita: quanto maior, mais tempo o card fica parado. */
  altura?: "normal" | "curta";
  como?: "div" | "li";
  /** Classes do elemento de fora (fora da tela estreita, é ele que ocupa o lugar no layout). */
  className?: string;
};

const ALTURAS = { normal: "estreita:jornada:h-[140dvh]", curta: "estreita:jornada:h-[100dvh]" };

/**
 * Em tela estreita com a jornada, o card entra pela direita, para e sai pela esquerda, preso à rolagem.
 *
 * O palco fica grudado na tela enquanto o passo atravessa o CENTRO dela (a mesma conta da câmera,
 * em `progressoLocal`). Para isso a faixa que o contém passa 50dvh acima e abaixo do passo: o palco
 * de um passo solta no instante em que o do seguinte prende, sem rolagem vazia entre os dois.
 * O palco recorta com `clip`, que não cria área de rolagem nem quebra o `sticky`.
 *
 * Nos outros casos (tela larga, sem 3D, movimento reduzido) é só um bloco comum.
 */
export function Deslizante({ children, altura = "normal", como = "div", className = "" }: Props) {
  const passo = useRef<HTMLDivElement & HTMLLIElement>(null);
  const estreita = useTelaEstreita();
  const jornada = useJornada();
  const ativo = estreita && jornada;
  const { scrollYProgress } = useScroll({ target: passo, offset: ["start center", "end center"] });
  const x = useTransform(scrollYProgress, (p) => (ativo ? `${deslocamento(p) * 100}vw` : "0vw"));

  // Pelo teclado, o foco pode cair num card que está fora da tela: traz o passo dele para o centro.
  const aoFocar = (e: FocusEvent) => {
    if (ativo && parseFloat(x.get()) !== 0 && e.target.matches(":focus-visible")) passo.current?.scrollIntoView({ block: "center" });
  };

  const Comp = como;
  return (
    <Comp ref={passo} className={`estreita:jornada:relative ${ALTURAS[altura]} ${className}`}>
      <div className="h-full estreita:jornada:pointer-events-none estreita:jornada:absolute estreita:jornada:-inset-x-5 estreita:jornada:-inset-y-[50dvh] estreita:jornada:h-auto">
        <div className="h-full estreita:jornada:sticky estreita:jornada:top-0 estreita:jornada:flex estreita:jornada:h-dvh estreita:jornada:items-end estreita:jornada:overflow-x-clip estreita:jornada:px-5 estreita:jornada:pb-6">
          <motion.div
            style={{ x }}
            onFocusCapture={aoFocar}
            className="h-full w-full estreita:jornada:pointer-events-auto estreita:jornada:h-auto"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </Comp>
  );
}
