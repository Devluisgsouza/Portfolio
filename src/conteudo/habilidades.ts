import type { CategoriaHabilidade } from "./tipos";

const base: CategoriaHabilidade[] = [
  {
    id: "ia",
    nome: "Desenvolvimento com IA",
    descricao: "A especialidade: agentes de IA programando comigo, do desenho ao deploy.",
    itens: [
      { nome: "Claude Code e agentes de IA", usadoEm: "Todos os projetos, inclusive este site", icone: "claude" },
      { nome: "Cursor", usadoEm: "Desenvolvimento do dia a dia", icone: "cursor" },
      { nome: "Engenharia de prompt", usadoEm: "Vi, o assistente do Vitto, e o agente de WhatsApp" },
      { nome: "Claude API (Anthropic)", usadoEm: "Assistente e prontuário por voz do Vitto", icone: "anthropic" },
      { nome: "Transcrição de voz", usadoEm: "Prontuário por voz do Vitto" },
      { nome: "Agente de WhatsApp", usadoEm: "Agendamento do Vitto" },
      { nome: "MCP", usadoEm: "Ferramentas ligadas aos agentes", icone: "mcp" },
      { nome: "Skills para agentes", usadoEm: "Fluxo de trabalho com agentes, inclusive neste site" },
    ],
  },
  {
    id: "frontend",
    nome: "Frontend",
    descricao: "Interfaces rápidas, acessíveis e com movimento que tem motivo.",
    itens: [
      { nome: "Next.js", usadoEm: "Luguys, Vitto e este site", icone: "nextjs" },
      { nome: "React", usadoEm: "Luguys, Vitto e este site", icone: "react" },
      { nome: "React Native", usadoEm: "Apps mobile" },
      { nome: "TypeScript", usadoEm: "Luguys, Vitto e este site", icone: "typescript" },
      { nome: "JavaScript", usadoEm: "Scripts deste site e projetos anteriores", icone: "javascript" },
      { nome: "HTML", usadoEm: "Todos os projetos", icone: "html" },
      { nome: "CSS", usadoEm: "Todos os projetos", icone: "css" },
      { nome: "Tailwind CSS", usadoEm: "Vitto e este site", icone: "tailwind" },
      { nome: "Three.js", usadoEm: "Luguys e a jornada deste site", icone: "threejs" },
      { nome: "React Router", usadoEm: "Projetos anteriores", icone: "react-router" },
      { nome: "CSS Modules", usadoEm: "Luguys", icone: "css-modules" },
      { nome: "Recharts", usadoEm: "Gráficos do Vitto" },
      { nome: "Sites em dois idiomas", usadoEm: "Modelo de coloproctologia da Luguys" },
    ],
  },
  {
    id: "backend",
    nome: "Backend e integrações",
    descricao: "As partes que ninguém vê e que precisam funcionar sempre.",
    itens: [
      { nome: "Node.js", usadoEm: "Vitto e scripts da Luguys e deste site", icone: "nodejs" },
      { nome: "Rotas de API e server actions", usadoEm: "Vitto" },
      { nome: "Netlify Functions", usadoEm: "Projetos anteriores" },
      { nome: "API oficial do WhatsApp", usadoEm: "Agendamento e confirmação de consultas do Vitto", icone: "whatsapp" },
      { nome: "AbacatePay", usadoEm: "Assinaturas do Vitto" },
      { nome: "Resend", usadoEm: "E-mails do Vitto", icone: "resend" },
      { nome: "Clerk", usadoEm: "Login do Vitto", icone: "clerk" },
      { nome: "Notificações push", usadoEm: "Avisos do Vitto no celular" },
      { nome: "Zod", usadoEm: "Validação de dados do Vitto", icone: "zod" },
      { nome: "Python", usadoEm: "Análise de dados e scripts, como o tratamento da foto deste site", icone: "python" },
    ],
  },
  {
    id: "dados",
    nome: "Banco de dados",
    descricao: "Dado de saúde e de dinheiro guardado com cuidado.",
    itens: [
      { nome: "PostgreSQL", usadoEm: "Vitto", icone: "postgresql" },
      { nome: "Neon", usadoEm: "Banco do Vitto", icone: "neon" },
      { nome: "Drizzle ORM", usadoEm: "Vitto", icone: "drizzle" },
    ],
  },
  {
    id: "deploy",
    nome: "Deploy e ferramentas",
    descricao: "Do commit ao ar, medindo o que importa.",
    itens: [
      { nome: "Vercel", usadoEm: "Luguys, Vitto e este site", icone: "vercel" },
      { nome: "Netlify", usadoEm: "Projetos anteriores", icone: "netlify" },
      { nome: "Git", usadoEm: "Todos os projetos", icone: "git" },
      { nome: "GitHub", usadoEm: "Todos os projetos", icone: "github" },
      { nome: "Vite", usadoEm: "Projetos front-end", icone: "vite" },
      { nome: "Sentry", usadoEm: "Monitoramento de erros do Vitto", icone: "sentry" },
      { nome: "Vercel Analytics", usadoEm: "Visitas da Luguys e do Vitto" },
    ],
  },
];

/**
 * A primeira categoria é a especialidade e aparece em destaque.
 * Em cada uma, as tecnologias com ícone vêm antes das que só têm o nome.
 */
export const categorias: CategoriaHabilidade[] = base.map((c) => ({
  ...c,
  itens: [...c.itens.filter((i) => i.icone), ...c.itens.filter((i) => !i.icone)],
}));
