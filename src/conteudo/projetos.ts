import type { Imagem, PassoCase, Projeto } from "./tipos";

/** Prints gerados por `pnpm assets:projetos` em public/imagens/projetos/<slug>/. */
function desktop(slug: string, nome: string, alt: string, altura = 900): Imagem {
  return { base: `/imagens/projetos/${slug}/${nome}`, larguras: [720, 1440, 2160], alt, largura: 1440, altura };
}
function celular(slug: string, alt: string): Imagem {
  return { base: `/imagens/projetos/${slug}/inicio-celular`, larguras: [390, 780], alt, largura: 390, altura: 844 };
}

/* ───────────── Luguys: o projeto principal, contado como case ───────────── */

/** Onde moram todos os projetos de demonstração. */
export const urlDemonstracoes = "https://luguys.com.br/#portfolio";

export const luguys: Projeto = {
  slug: "luguys",
  nome: "Luguys",
  tipo: "Minha marca de sites e sistemas",
  url: "https://luguys.com.br/",
  resumo: "Criação de sites e sistemas para empreendedores.",
  oQueE:
    "A Luguys é a minha marca de criação de sites, lojas virtuais, landing pages e sistemas de gestão para empreendedores. O site dela é a vitrine do que eu faço.",
  paraQuem: "Empreendedores que querem ser encontrados na internet e receber contato de clientes.",
  problema:
    "Quem tem um negócio sabe que precisa de um site, mas não sabe qual, nem como ele ficaria. Sem ver um exemplo do próprio ramo, a decisão fica para depois.",
  funcionalidades: [
    "Modelos demonstrativos por segmento, abertos no computador e no celular",
    "Simulador que indica o tipo de site em três perguntas",
    "Pedido de orçamento pelo WhatsApp com a mensagem já escrita",
    "Cenas em 3D que carregam sob demanda",
  ],
  tecnologias: ["Next.js", "React", "TypeScript", "Three.js", "CSS Modules", "Lenis", "Vitest", "Vercel"],
  papelIA:
    "Cada parte nasceu de uma especificação escrita com a IA antes do código. Agentes implementaram, testes automáticos conferem as regras do conteúdo e eu decidi o desenho, o texto e o que ia ao ar.",
  capa: desktop("luguys", "inicio", "Página inicial da Luguys com um mural de sites de vários segmentos"),
  celular: celular("luguys", "Página inicial da Luguys no celular"),
};

export const passosLuguys: PassoCase[] = [
  {
    id: "problema",
    titulo: "O problema",
    texto: luguys.problema,
    imagem: luguys.capa,
  },
  {
    id: "modelos",
    titulo: "Um modelo para cada negócio",
    texto:
      "Saúde, nutrição, advocacia, barbearia, oficina, venda de carro e blog: cada segmento tem um modelo completo e navegável, para o empreendedor ver como pode ficar o site dele antes de pedir um orçamento.",
    imagem: desktop("luguys", "portfolio", "Portfólio da Luguys com os modelos de site abertos em leque"),
  },
  {
    id: "simulador",
    titulo: "Que site você precisa?",
    texto:
      "Três perguntas sobre o negócio, o objetivo e o prazo indicam o tipo de site e montam a mensagem do WhatsApp. Nada fica gravado: tudo acontece no aparelho de quem responde.",
    imagem: desktop("luguys", "simulador", "Simulador da Luguys perguntando o tipo de negócio"),
  },
  {
    id: "ia",
    titulo: "Como a IA construiu isso",
    texto: luguys.papelIA,
    imagem: celular("luguys", "Página inicial da Luguys no celular"),
  },
  {
    id: "demonstracoes",
    titulo: "Todos os meus projetos de demonstração",
    texto:
      "Eles estão reunidos no site da Luguys. Cada um abre no computador e no celular, com link para navegar no site de verdade.",
    imagem: desktop("luguys", "inicio", "Mural da Luguys com os projetos de demonstração"),
  },
];

/* ───────────── Vitto: o segundo projeto, em uma parada só ───────────── */

export const vitto: Projeto = {
  slug: "vitto",
  nome: "Vitto",
  tipo: "SaaS lançado, com usuários",
  url: "https://vitto.ia.br/",
  resumo: "Gestão com IA para clínicas e consultórios brasileiros.",
  oQueE:
    "Um SaaS que reúne agenda, prontuário eletrônico, atendimento pelo WhatsApp e financeiro de clínicas e consultórios, com inteligência artificial onde ela poupa tempo de verdade.",
  paraQuem: "Médicos, clínicas com vários profissionais e as recepções que cuidam da agenda deles.",
  problema:
    "A rotina da clínica se divide entre agenda, WhatsApp, papel e planilha. A recepção passa o dia remarcando consulta e o médico digita a evolução depois do expediente.",
  funcionalidades: [
    "WhatsApp oficial da Meta em que o assistente marca, remarca e confirma consultas",
    "Prontuário por voz: a consulta vira um rascunho de evolução no formato SOAP",
    "Vi, o assistente que tira dúvidas do sistema e leva o usuário até a tela certa",
    "Financeiro calculado a partir das consultas, com valor por convênio",
    "Documentos no timbrado do médico, equipe com permissões e importação de dados",
  ],
  tecnologias: [
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Drizzle ORM",
    "PostgreSQL",
    "Neon",
    "Clerk",
    "Resend",
    "AbacatePay",
    "Claude (Anthropic)",
    "WhatsApp Cloud API",
  ],
  papelIA:
    "IA dentro do produto (o assistente, a transcrição da consulta e o agente de WhatsApp) e IA construindo o produto: especificação escrita com a IA antes do código, agentes implementando, testes de regra de negócio e revisão crítica antes de cada entrega.",
  capa: desktop("vitto", "inicio", "Página inicial do Vitto: gestão com IA para clínicas brasileiras"),
  celular: celular("vitto", "Página inicial do Vitto no celular"),
};

/** Projetos depois do principal, na ordem exibida. */
export const projetos: Projeto[] = [vitto];
