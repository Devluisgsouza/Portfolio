/**
 * Interpretador do modo prompt: transforma o que o visitante digitou numa
 * resposta curta e numa ação (rolar até uma seção, abrir um projeto...).
 * Roda inteiro no navegador, por palavras-chave. Sem API, sem custo por visita.
 */
import { projetos, vitto } from "@/conteudo/projetos";

export type Acao =
  | { tipo: "rolar"; alvo: string }
  | { tipo: "abrir-projeto"; slug: string }
  | { tipo: "copiar-email" }
  | { tipo: "sudo" }
  | { tipo: "nenhuma" };

export type Resposta = { texto: string; acao: Acao };

export const SUGESTOES = ["me mostra o Vitto", "quais tecnologias você usa?", "como você usa IA?", "quero falar com você"];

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
    palavras: ["vitto", "saas", "clinica", "prontuario", "carro chefe", "carro-chefe", "principal"],
    resposta: () =>
      secao("vitto", `${vitto.nome}: ${vitto.resumo} É o projeto principal. Rolando até o case completo.`),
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
    resposta: () => secao("projetos", "Seis projetos no ar. O Vitto vem primeiro, os outros cinco logo depois."),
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

export function interpretar(entrada: string): Resposta {
  const frase = normalizar(entrada);

  if (!frase) return { texto: "Pode perguntar. Ou digite ajuda.", acao: { tipo: "nenhuma" } };

  if (frase === "sudo" || frase.startsWith("sudo ")) {
    return { texto: "Permissão concedida. Olha o retrato lá em cima.", acao: { tipo: "sudo" } };
  }

  if (["ajuda", "help", "comandos", "?"].includes(frase)) {
    return {
      texto: "Tente: projetos, vitto, processo, habilidades, sobre, contato ou o nome de um projeto. Tem também um comando escondido.",
      acao: { tipo: "nenhuma" },
    };
  }

  // O nome de um projeto abre o painel dele.
  const projeto = projetos.find((p) => {
    const nome = normalizar(p.nome);
    return frase.includes(nome) || frase.includes(normalizar(p.slug).replace(/-/g, " ")) || frase.split(" ").includes(nome.split(" ")[0]!);
  });
  if (projeto && !frase.includes("vitto")) {
    return { texto: `${projeto.nome}: ${projeto.resumo} Abrindo os detalhes.`, acao: { tipo: "abrir-projeto", slug: projeto.slug } };
  }

  for (const intencao of intencoes) {
    if (intencao.palavras.some((p) => contem(frase, p))) return intencao.resposta();
  }

  return {
    texto: "Não entendi esse pedido. Tente projetos, vitto, processo, habilidades ou contato.",
    acao: { tipo: "nenhuma" },
  };
}
