import type { CategoriaHabilidade } from "./tipos";

/** A primeira categoria é a especialidade e aparece em destaque. */
export const categorias: CategoriaHabilidade[] = [
  {
    id: "ia",
    nome: "Desenvolvimento com IA",
    descricao: "A especialidade: agentes de IA programando comigo, do desenho ao deploy.",
    itens: [
      { nome: "Claude Code e agentes de IA", usadoEm: "Todos os projetos, inclusive este site" },
      { nome: "Cursor", usadoEm: "Desenvolvimento do dia a dia" },
      { nome: "Engenharia de prompt", usadoEm: "Vi, o assistente do Vitto, e o agente de WhatsApp" },
      { nome: "Claude API (Anthropic)", usadoEm: "Assistente e prontuário por voz do Vitto" },
      { nome: "Transcrição de voz", usadoEm: "Prontuário por voz do Vitto" },
      { nome: "Agente de WhatsApp", usadoEm: "Agendamento do Vitto" },
      { nome: "Skills e MCP", usadoEm: "Fluxo de trabalho com agentes, inclusive neste site" },
    ],
  },
  {
    id: "frontend",
    nome: "Frontend",
    descricao: "Interfaces rápidas, acessíveis e com movimento que tem motivo.",
    itens: [
      { nome: "Next.js", usadoEm: "Vitto, Coloproctologia, Camila Lichand e este site" },
      { nome: "React", usadoEm: "Vitto, Costs e este site" },
      { nome: "React Native", usadoEm: "Apps mobile" },
      { nome: "TypeScript", usadoEm: "Vitto, Coloproctologia, Camila Lichand e este site" },
      { nome: "JavaScript", usadoEm: "Weather City, Chat FURIA e Costs" },
      { nome: "HTML e CSS", usadoEm: "Todos os projetos" },
      { nome: "Tailwind CSS", usadoEm: "Vitto, Coloproctologia, Camila Lichand e este site" },
      { nome: "Three.js", usadoEm: "Coloproctologia, Chat FURIA e o retrato deste site" },
      { nome: "React Router", usadoEm: "Costs" },
      { nome: "CSS Modules", usadoEm: "Costs" },
      { nome: "Recharts", usadoEm: "Gráficos do Vitto" },
      { nome: "Sites em dois idiomas", usadoEm: "Coloproctologia" },
    ],
  },
  {
    id: "backend",
    nome: "Backend e integrações",
    descricao: "As partes que ninguém vê e que precisam funcionar sempre.",
    itens: [
      { nome: "Node.js", usadoEm: "Vitto e Chat FURIA" },
      { nome: "Rotas de API e server actions", usadoEm: "Vitto" },
      { nome: "Netlify Functions", usadoEm: "Chat FURIA" },
      { nome: "API oficial do WhatsApp", usadoEm: "Agendamento e confirmação de consultas do Vitto" },
      { nome: "AbacatePay", usadoEm: "Assinaturas do Vitto" },
      { nome: "Resend", usadoEm: "E-mails do Vitto" },
      { nome: "Clerk", usadoEm: "Login do Vitto" },
      { nome: "Notificações push", usadoEm: "Avisos do Vitto no celular" },
      { nome: "Zod", usadoEm: "Validação de dados do Vitto" },
      { nome: "Python", usadoEm: "Análise de dados e scripts, como o tratamento da foto deste site" },
    ],
  },
  {
    id: "dados",
    nome: "Banco de dados",
    descricao: "Dado de saúde e de dinheiro guardado com cuidado.",
    itens: [
      { nome: "PostgreSQL", usadoEm: "Vitto" },
      { nome: "Neon", usadoEm: "Banco do Vitto" },
      { nome: "Drizzle ORM", usadoEm: "Vitto" },
    ],
  },
  {
    id: "deploy",
    nome: "Deploy e ferramentas",
    descricao: "Do commit ao ar, medindo o que importa.",
    itens: [
      { nome: "Vercel", usadoEm: "Vitto, Coloproctologia e Camila Lichand" },
      { nome: "Netlify", usadoEm: "Weather City, Chat FURIA, Costs e este site" },
      { nome: "Git e GitHub", usadoEm: "Todos os projetos" },
      { nome: "Vite", usadoEm: "Projetos front-end" },
      { nome: "Sentry", usadoEm: "Monitoramento de erros do Vitto" },
      { nome: "Vercel Analytics", usadoEm: "Visitas do site do Vitto" },
    ],
  },
];
