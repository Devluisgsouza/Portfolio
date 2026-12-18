/**
 * Interpretador do modo prompt (detalhe escondido: Ctrl K ou "/"): transforma o que o
 * visitante digitou numa resposta curta e numa ação. Pedir uma seção ou um projeto
 * ("leve-me até o Vitto") faz a câmera da jornada voar até lá.
 * Roda inteiro no navegador, por palavras-chave. Sem API, sem custo por visita.
 */
import { luguys, vitto } from "@/conteudo/projetos";

export type Acao =
  | { tipo: "rolar"; alvo: string }
  | { tipo: "copiar-email" }
  | { tipo: "sudo" }
  | { tipo: "nenhuma" };

export type Resposta = { texto: string; acao: Acao };

export const SUGESTOES = ["leve-me até a Luguys", "quais tecnologias você usa?", "como você usa IA?", "quero falar com você"];

/** Minúsculas, sem acento e sem pontuação. */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9@.\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type Intencao = { palavras: string[]; resposta: () => Resposta };

const secao = (alvo: string, texto: string): Resposta => ({ texto, acao: { tipo: "rolar", alvo } });

// A ordem importa: as mais específicas vêm primeiro.
const intencoes: Intencao[] = [
  {
    palavras: ["copiar email", "copiar e-mail", "copia o email", "copie o email"],
    resposta: () => ({ texto: "Pronto, o e-mail foi copiado.", acao: { tipo: "copiar-email" } }),
  },
  {
    palavras: ["vitto", "saas", "clinica", "prontuario"],
    resposta: () => secao(vitto.slug, `${vitto.nome}: ${vitto.resumo} Já lançado e com usuários. Voando até ele.`),
  },
  {
    palavras: ["demonstracao", "demonstracoes", "modelo", "modelos", "demo", "demos"],
    resposta: () =>
      secao(`${luguys.slug}-demonstracoes`, "Todos os meus projetos de demonstração estão no site da Luguys. Levando você até o link."),
  },
  {
    palavras: ["luguys", "marca", "carro chefe", "carro-chefe", "principal"],
    resposta: () => secao(luguys.slug, `${luguys.nome}: ${luguys.resumo} É o meu projeto principal. Voando até lá.`),
  },
  {
    palavras: ["contato", "falar", "conversar", "email", "e-mail", "whatsapp", "contratar", "orcamento", "linkedin", "github", "chamar"],
    resposta: () => secao("contato", "Fala comigo pelo e-mail ou pelo WhatsApp. Levando você até o contato."),
  },
  {
    palavras: ["como voce usa ia", "como voce trabalha", "processo", "metodo", "vibe coding", "agente", "agentes", "fluxo", "trabalha com ia", "usa ia"],
    resposta: () => secao("processo", "Da ideia ao produto no ar, com agentes de IA em cada etapa. Veja o processo."),
  },
  {
    palavras: ["tecnologia", "tecnologias", "stack", "habilidade", "habilidades", "ferramenta", "ferramentas", "linguagem", "linguagens", "sabe", "domina", "skills"],
    resposta: () => secao("habilidades", "IA no centro, com Next.js, TypeScript e PostgreSQL em volta. Abrindo as habilidades."),
  },
  {
    palavras: ["projetos", "projeto", "trabalhos", "portfolio", "cases", "fez", "construiu"],
    resposta: () => secao(luguys.slug, "A Luguys é o principal e o Vitto vem logo depois. Os de demonstração estão no site da Luguys."),
  },
  {
    palavras: ["quem e voce", "quem e", "sobre", "voce e", "idade", "formacao", "onde mora", "jacarei"],
    resposta: () => secao("sobre", "Luis, 26 anos, formado em ADS, de Jacareí. Mais sobre mim aqui."),
  },
  {
    palavras: ["inicio", "topo", "home", "comeco", "voltar"],
    resposta: () => secao("inicio", "Voltando ao início."),
  },
];

function contem(frase: string, palavra: string): boolean {
  const p = normalizar(palavra);
  if (p.includes(" ")) return frase.includes(p);
  return frase.split(" ").includes(p);
}

export type Opcoes = {
  /** A jornada 3D está ativa (muda a resposta do comando escondido). */
  tem3d?: boolean;
};

export function interpretar(entrada: string, { tem3d = true }: Opcoes = {}): Resposta {
  const frase = normalizar(entrada);

  if (!frase) return { texto: "Pode perguntar. Ou digite ajuda.", acao: { tipo: "nenhuma" } };

  if (frase === "sudo" || frase.startsWith("sudo ")) {
    return tem3d
      ? { texto: "Permissão concedida. Olha a rede.", acao: { tipo: "sudo" } }
      : { texto: "Permissão concedida. Com o 3D desligado, fica só o aviso: você tem acesso root ao meu portfólio.", acao: { tipo: "nenhuma" } };
  }

  if (["ajuda", "help", "comandos", "?"].includes(frase)) {
    return {
      texto: "Tente: luguys, vitto, demonstrações, processo, habilidades, sobre ou contato. Tem também um comando escondido.",
      acao: { tipo: "nenhuma" },
    };
  }

  for (const intencao of intencoes) {
    if (intencao.palavras.some((p) => contem(frase, p))) return intencao.resposta();
  }

  return {
    texto: "Não entendi esse pedido. Tente luguys, vitto, processo, habilidades ou contato.",
    acao: { tipo: "nenhuma" },
  };
}
