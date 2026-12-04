import { perfil } from "@/conteudo/perfil";
import { Inclinar } from "../efeitos/Inclinar";
import { Revelar } from "../efeitos/Revelar";

const fatos = [
  { rotulo: "Formação", valor: perfil.formacao },
  { rotulo: "Base", valor: `${perfil.cidade}, ${perfil.estado}` },
  { rotulo: "Foco", valor: "Desenvolvimento com IA" },
  { rotulo: "Entrego", valor: "SaaS, sites, landing pages e apps" },
];

export function Sobre() {
  return (
    <section id="sobre" aria-labelledby="titulo-sobre" className="relative mx-auto max-w-6xl px-5 py-24 lg:py-32">
      <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <Revelar className="mx-auto w-full max-w-[420px]">
          <Inclinar className="rounded-card" graus={5}>
            <div className="vidro relative overflow-hidden rounded-card">
              <div
                aria-hidden
                className="absolute inset-0"
                style={{ background: "radial-gradient(circle at 50% 35%, rgb(108 68 217 / 0.55), transparent 70%)" }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element -- export estático; WebP já otimizado */}
              <img
                src="/imagens/retrato/recorte.webp"
                alt="Foto de Luis Guilherme de Souza, de camisa polo branca, com a mão no queixo, olhando para o lado"
                width={900}
                height={900}
                loading="lazy"
                decoding="async"
                className="relative w-full"
              />
            </div>
          </Inclinar>
        </Revelar>

        <Revelar atraso={0.1}>
          <h2 id="titulo-sobre" className="titulo-secao">
            Sobre mim
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-texto-2">
            <p>
              Sou {perfil.nome}, tenho {perfil.idade} anos, moro em {perfil.cidade} ({perfil.estado}) e me formei em{" "}
              {perfil.formacao}. Na faculdade construí a base em banco de dados, análise de dados e desenvolvimento de software.
            </p>
            <p>
              Hoje meu trabalho é desenvolver com IA. Uso agentes para desenhar, escrever, testar e publicar produtos completos:
              sites, landing pages, apps e SaaS como o Vitto.
            </p>
            <p>Sou dedicado e responsável, gosto de aprender tecnologia nova e trabalho bem em equipe. Desafio é o que me move.</p>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-3">
            {fatos.map((f) => (
              <div key={f.rotulo} className="vidro rounded-interno p-4">
                <dt className="font-mono text-xs text-texto-3">{f.rotulo}</dt>
                <dd className="mt-1 font-medium [overflow-wrap:anywhere]">{f.valor}</dd>
              </div>
            ))}
          </dl>
        </Revelar>
      </div>
    </section>
  );
}
