# Portfólio reconstruído: desenvolvedor especialista em IA

Data: 2026-12-04 · Status: aprovado no brainstorming

## Objetivo

Nos primeiros segundos, o visitante entende que Luis Guilherme de Souza constrói produtos
reais, completos e bem acabados usando IA, e com velocidade. O site é a prova: precisa ser
tecnicamente impressionante sem prejudicar leitura, navegação, performance ou acessibilidade.

## Conceito

"A interface de um agente de IA". Preloader como boot de terminal, retrato que se monta de
partículas, títulos que se decodificam, modo prompt para navegar. Tema escuro, vidro, luzes
desfocadas.

## Decisões aprovadas

| Tema | Decisão |
|---|---|
| Foto | Retrato em partículas (canvas/Three.js) no hero; foto real recortada no "Sobre" |
| Paleta | Lavender (#4B2E83, #6C44D9, #9671F6, #BCA6FF, #DDD0FF, #F5F2FF) + neutros. Sem acento por projeto |
| Ordem | Preloader → Hero → Vitto (case) → Projetos → Como trabalho com IA → Habilidades → Sobre → Contato → Rodapé |
| Vitto | Case com rolagem storytelling: passos à esquerda, janela de navegador fixa trocando prints |
| Demais projetos | Bento de vidro com inclinação 3D e luz no cursor; clique abre painel com apresentação completa |
| Detalhe memorável | Modo prompt (Ctrl+K ou /), intenções por palavra-chave no navegador, sem API. `sudo` = easter egg |
| Stack | Next.js (App Router) com `output: 'export'`, TypeScript, Tailwind v4, motion, lenis, three |
| Tipografia | Syne (títulos) + Geist (texto) + JetBrains Mono (técnico) |
| Idioma | Só português (o site atual não tem versão em inglês) |

## Sistema de design

- Fundo `#0B0718` e superfícies neutras escuras violáceas; texto `#F5F2FF` e secundário
  lavanda acinzentado com contraste AA.
- Vidro em 3 níveis (`--vidro-1..3`), bordas `rgba(221,208,255,.12–.24)`.
- Sombra = brilho (glow) lavanda, não sombra preta.
- Raios: 10, 16, 24, pílula. Espaçamento base 4. Tokens em CSS variables via `@theme`.

## Seções e conteúdo

1. **Hero**: selo "disponível", nome (h1), "Desenvolvedor especialista em desenvolvimento com
   IA", frase forte, CTAs "Ver projetos" e "Falar comigo", retrato em partículas, faixa mono com
   fatos verificáveis.
2. **Vitto**: problema; WhatsApp que agenda (API oficial da Meta); prontuário por voz (SOAP,
   áudio descartado, revisão humana); Vi, o assistente; gestão (financeiro, documentos, equipe,
   importação); papel da IA no produto e no desenvolvimento. Stack: Next.js, TypeScript, Tailwind,
   Drizzle, PostgreSQL, Neon, Clerk, Resend, AbacatePay, Claude (Anthropic), WhatsApp Cloud API.
   Prints só de páginas públicas (nunca do /admin).
3. **Projetos**: Coloproctologia (site-modelo para especialista, card grande), Camila Lichand,
   Weather City, Chat FURIA (sem prometer dados ao vivo), Costs (exige login: usar print
   existente). Ordem: a definida pelo usuário.
4. **Como trabalho com IA**: 5 etapas (ideia → desenho com a IA → construção com agentes →
   revisão/testes/build → no ar, medindo), linha que se desenha na rolagem, mini terminal por
   etapa.
5. **Habilidades**: constelação por categoria (IA no centro). Hover/foco destaca e mostra onde
   foi usada. Lista agrupada no celular e para leitor de tela.
6. **Sobre**: texto real reescrito (26 anos, ADS, Jacareí/SP) com foco em IA + foto recortada.
7. **Contato**: e-mail (com copiar), WhatsApp, GitHub, LinkedIn, localização.
8. **Rodapé**: nome, ano, "construído com IA", dica do Ctrl+K.

### Habilidades (todas confirmadas pelo usuário)

- IA: Claude Code / agentes de IA, Cursor, engenharia de prompt, Claude API, transcrição de voz,
  agente de WhatsApp, skills e MCP.
- Frontend: Next.js, React, React Native, TypeScript, JavaScript, HTML e CSS, Tailwind,
  Three.js, React Router, CSS Modules, Recharts, i18n.
- Backend e integrações: Node.js, Next.js (API/server actions), Netlify Functions, WhatsApp
  Cloud API, AbacatePay, Resend, Clerk, notificações push, Zod, Python.
- Banco: PostgreSQL, Neon, Drizzle ORM.
- Deploy e ferramentas: Vercel, Netlify, Git/GitHub, Vite, Sentry, Vercel Analytics.

## Interações

Preloader (< 1,5 s, 1x por sessão); cursor personalizado (só `pointer: fine`); botões
magnéticos; títulos decodificados (1x); revelação na rolagem; Lenis; parallax nas luzes;
inclinação 3D e luz nos cards; retrato em partículas reage ao cursor e pausa fora da tela.
`prefers-reduced-motion`: tudo vira fade simples ou estático. Celular: retrato estático
pontilhado, sem cursor, sem inclinação.

## Arquitetura

- `src/conteudo/*`: dados tipados (projetos, habilidades, contato, perfil). Adicionar projeto =
  um objeto + prints.
- `src/componentes/{secoes,efeitos,hero,prompt,ui}`.
- `scripts/tratar-foto.py` (gera pontos, fallback e recorte a partir de `images/EuPerfil.jpg`,
  sem alterá-lo) e `scripts/capturar-projetos.mjs` (Chrome headless sem login).
- O original da foto não vai para `public/`.

## Qualidade

- Performance: Three.js por `import()` após a 1ª pintura, só em desktop com mouse; `next/font`;
  imagens com dimensão; meta Lighthouse 95+.
- Acessibilidade: semântica, um h1, foco visível, pular para o conteúdo, painéis com foco preso
  e Esc, tudo operável por teclado, AA.
- SEO: metadados, OG 1200×630 gerado no build, JSON-LD Person, sitemap, robots. URL base num
  só lugar (`devluisportfolio.netlify.app`).
- Testes: Vitest para o interpretador do modo prompt e integridade dos dados.
- Verificação final no navegador (pedido explícito do usuário): seções no desktop e no
  celular, links, console.
