import type { EtapaProcesso } from "./tipos";

/** Como eu trabalho com IA, da ideia ao produto no ar. */
export const etapas: EtapaProcesso[] = [
  {
    titulo: "Ideia",
    texto: "Começa por um problema real e por quem sofre com ele. Antes de qualquer código, entendo o que precisa existir.",
    terminal: ["> qual problema isso resolve?", "> para quem?", "ok: objetivo definido"],
  },
  {
    titulo: "Desenho com a IA",
    texto:
      "Converso com a IA uma pergunta de cada vez, comparo caminhos e fecho uma especificação curta. O plano fica escrito antes da primeira linha.",
    terminal: ["> brainstorm", "  3 abordagens comparadas", "ok: spec e plano salvos"],
  },
  {
    titulo: "Construção com agentes",
    texto:
      "Agentes de IA implementam o plano em partes pequenas, seguindo as regras do projeto. Eu reviso cada decisão que importa.",
    terminal: ["> implementar o próximo passo", "  diff revisado", "ok: componente pronto"],
  },
  {
    titulo: "Revisão, testes e build",
    texto: "Regra de negócio tem teste. Tipos, lint e build passam antes de cada commit, e uma revisão crítica procura o que escapou.",
    terminal: ["> pnpm test && pnpm build", "  testes passaram", "ok: build sem avisos"],
  },
  {
    titulo: "No ar, medindo",
    texto: "Deploy na Vercel ou na Netlify e acompanhamento do que acontece de verdade: erros, desempenho e uso.",
    terminal: ["> deploy production", "  https://vitto.ia.br", "ok: no ar"],
  },
];
