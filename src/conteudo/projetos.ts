import type { Imagem, PassoCase, Projeto } from "./tipos";

/** Prints gerados por `pnpm assets:projetos` em public/imagens/projetos/<slug>/. */
function desktop(slug: string, nome: string, alt: string, altura = 900): Imagem {
  return { base: `/imagens/projetos/${slug}/${nome}`, larguras: [720, 1440], alt, largura: 1440, altura };
}
function celular(slug: string, alt: string): Imagem {
  return { base: `/imagens/projetos/${slug}/inicio-celular`, larguras: [390], alt, largura: 390, altura: 844 };
}

/* ───────────── Vitto: o carro-chefe, contado como case ───────────── */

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

export const passosVitto: PassoCase[] = [
  {
    id: "problema",
    titulo: "O problema",
    texto: vitto.problema,
    imagem: vitto.capa,
  },
  {
    id: "whatsapp",
    titulo: "A agenda que atende pelo WhatsApp",
    texto:
      "A clínica conecta o próprio número pela API oficial da Meta. O paciente marca, remarca e confirma conversando com o Vi, que só oferece horários livres de verdade. Quando precisa de gente, ele passa a conversa para a recepção.",
    imagem: desktop("vitto", "whatsapp", "Tela do Vitto mostrando o agendamento pelo WhatsApp em quatro passos"),
  },
  {
    id: "prontuario",
    titulo: "Você atende, a evolução se escreve",
    texto:
      "O médico grava a consulta e a IA devolve um rascunho de evolução no formato SOAP. O áudio é descartado, nada é salvo sem revisão e o que a IA não entendeu bem vem marcado para conferir.",
    imagem: desktop("vitto", "prontuario", "Tela do Vitto mostrando a gravação da consulta e a evolução escrita pela IA"),
  },
  {
    id: "assistente",
    titulo: "Dúvida no sistema? Pergunte ao Vi",
    texto:
      "Um assistente que conhece cada tela e cada regra do Vitto, responde na hora e abre a tela certa. Ele só sabe do sistema: não lê agenda, prontuário nem dado de paciente.",
    imagem: desktop("vitto", "assistente", "Tela do Vitto mostrando o assistente Vi respondendo uma dúvida"),
  },
  {
    id: "gestao",
    titulo: "A gestão inteira no mesmo lugar",
    texto:
      "Faturamento calculado a partir das consultas, orçamentos, documentos no timbrado, equipe com acessos separados e importação dos dados do sistema antigo.",
    imagem: desktop("vitto", "gestao", "Tela do Vitto mostrando o faturamento do mês e um orçamento"),
  },
  {
    id: "ia",
    titulo: "Como a IA construiu isso",
    texto: vitto.papelIA,
    imagem: celular("vitto", "Página inicial do Vitto no celular"),
  },
];

/* ───────────── Demais projetos, na ordem definida ───────────── */

export const projetos: Projeto[] = [
  {
    slug: "coloproctologia",
    nome: "Coloproctologia",
    tipo: "Site-modelo para especialista",
    url: "https://coloproctologia.vercel.app/",
    resumo: "O intestino em 3D, explicado sem tabu.",
    oQueE:
      "Um site para coloproctologistas que ensina enquanto apresenta: uma jornada em 3D pelo caminho do alimento, sinais de alerta, doenças, exames e as campanhas Março Azul, Maio Roxo e Setembro Verde.",
    paraQuem: "Médicos coloproctologistas e os pacientes que chegam com vergonha de perguntar.",
    problema:
      "É uma especialidade de que quase ninguém fala. O paciente adia a consulta por constrangimento e chega sem entender o próprio corpo.",
    funcionalidades: [
      "Jornada 3D guiada pela rolagem, em oito paradas pelo trato digestivo",
      "Sinais que merecem avaliação, doenças inflamatórias e tipos de hemorroida",
      "Exames explicados, campanhas de prevenção e perguntas frequentes",
      "Versões em português e inglês",
    ],
    tecnologias: ["Next.js", "TypeScript", "Three.js", "Tailwind CSS", "Vercel"],
    papelIA:
      "Desenvolvido com agentes de IA, da cena 3D guiada pela rolagem ao conteúdo médico revisado e à versão em inglês.",
    capa: desktop("coloproctologia", "inicio", "Página inicial do site de Coloproctologia com o intestino em 3D"),
    celular: celular("coloproctologia", "Site de Coloproctologia no celular"),
  },
  {
    slug: "camila-lichand",
    nome: "Camila Lichand",
    tipo: "Site institucional",
    url: "https://camila-lichand.vercel.app/",
    resumo: "Site de nutricionista feito para virar agendamento.",
    oQueE:
      "O site da nutricionista clínica Camila Lichand, com atendimento presencial em Jacareí e São José dos Campos e também online.",
    paraQuem: "Pacientes que querem emagrecer, controlar diabetes e colesterol ou cuidar do coração.",
    problema:
      "Transmitir a formação e a experiência da profissional e levar o visitante até a primeira consulta, sem atrito.",
    funcionalidades: [
      "Apresentação com formação, especializações e 17 anos de experiência",
      "Para quem é o acompanhamento e como funciona a consulta",
      "Locais de atendimento, agendamento e perguntas frequentes",
      "Tema claro e escuro",
    ],
    tecnologias: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    papelIA: "Construído com agentes de IA, do texto pensado para busca local ao layout nos dois temas.",
    capa: desktop("camila-lichand", "inicio", "Página inicial do site da nutricionista Camila Lichand"),
    celular: celular("camila-lichand", "Site da nutricionista Camila Lichand no celular"),
  },
  {
    slug: "weather-city",
    nome: "Weather City",
    tipo: "Aplicação web",
    url: "https://weathercitypage.netlify.app/",
    resumo: "O clima de qualquer cidade, em tempo real.",
    oQueE: "Uma aplicação que mostra o clima atual de qualquer cidade, estado ou país, consumindo uma API pública de meteorologia.",
    paraQuem: "Quem quer consultar o tempo rápido, sem anúncios nem excesso de informação.",
    problema: "Saber temperatura, umidade e vento de um lugar em segundos.",
    funcionalidades: [
      "Busca por cidade ou estado",
      "Cidades populares agrupadas por continente",
      "Temperatura, condição do céu, umidade e vento",
    ],
    tecnologias: ["HTML", "CSS", "JavaScript", "OpenWeather API", "Netlify"],
    papelIA: "Interface e integração com a API construídas com apoio de agentes de IA.",
    capa: desktop("weather-city", "inicio", "Weather City mostrando o clima de São Paulo"),
    celular: celular("weather-city", "Weather City no celular"),
  },
  {
    slug: "chat-furia",
    nome: "Chat FURIA",
    tipo: "Chat para fãs",
    url: "https://chat-furia.netlify.app/",
    resumo: "Um assistente de chat feito por um fã da FURIA.",
    oQueE:
      "Um assistente de chat não oficial para fãs da FURIA no Counter-Strike, com respostas sobre line-up, história, títulos, loja e onde assistir.",
    paraQuem: "A torcida da FURIA.",
    problema: "Reunir num lugar só as respostas que o fã procura espalhadas por vários sites.",
    funcionalidades: [
      "Reconhecimento de intenções com base de conhecimento própria",
      "Sugestões rápidas para as perguntas mais comuns",
      "Links para as fontes atualizadas de partidas e resultados",
      "Fundo em pontos 3D",
    ],
    tecnologias: ["HTML", "CSS", "JavaScript", "Three.js", "Node.js", "Netlify Functions"],
    papelIA: "Base de conhecimento, reconhecimento de intenções e o fundo 3D desenvolvidos com agentes de IA.",
    capa: desktop("chat-furia", "inicio", "Chat FURIA respondendo sobre o line-up do time"),
    celular: celular("chat-furia", "Chat FURIA no celular"),
  },
  {
    slug: "costs",
    nome: "Costs",
    tipo: "Aplicação web",
    url: "https://costsprojects.netlify.app/",
    resumo: "Orçamento e custos de projetos sob controle.",
    oQueE:
      "Uma aplicação React para gerenciar os custos de projetos: cada projeto tem orçamento, serviços e o quanto ainda está disponível.",
    paraQuem: "Quem toca projetos e precisa saber quanto já gastou.",
    problema: "Acompanhar o orçamento de cada projeto sem planilha.",
    funcionalidades: [
      "Projetos com orçamento, categoria e progresso de gasto",
      "Serviços com custo e descrição",
      "Entrada com usuário e senha, com conta criada no primeiro acesso",
      "Dados guardados no próprio navegador",
    ],
    tecnologias: ["React", "React Router", "CSS Modules", "JavaScript", "Netlify"],
    papelIA: "Redesenho da interface e evolução do código feitos com agentes de IA.",
    capa: desktop("costs", "projeto", "Tela de um projeto no Costs com orçamento, total utilizado e serviços", 982),
    observacao: "O Costs pede entrada com usuário. O print mostra a tela de um projeto por dentro.",
  },
];
