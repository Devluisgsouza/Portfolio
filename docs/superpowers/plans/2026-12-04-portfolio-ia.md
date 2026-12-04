# Plano: portfólio reconstruído (desenvolvedor especialista em IA)

Spec: `docs/superpowers/specs/2026-12-04-portfolio-ia.md`

1. **Base Next.js**: trocar Vite por Next (export estático), TS estrito, Tailwind v4, ESLint,
   Vitest. Site antigo sai (fica no histórico do git). `netlify.toml` publica `out/`.
2. **Assets**: `scripts/tratar-foto.py` → `public/imagens/retrato-*.{webp,avif}`,
   `src/hero/pontos.json`; `scripts/capturar-projetos.mjs` → prints desktop/celular em
   `public/imagens/projetos/`. Conferir cada imagem.
3. **Dados**: `src/conteudo/` tipado + teste de integridade.
4. **Sistema de design**: tokens em `globals.css` (`@theme`), fontes, componentes `ui/`.
5. **Efeitos**: rolagem suave, revelar, decodificar, magnético, inclinar, cursor, preloader,
   todos com `prefers-reduced-motion`.
6. **Seções**: Hero (+ retrato em partículas sob demanda), Vitto, Projetos (+ painel),
   Processo, Habilidades, Sobre, Contato, Rodapé.
7. **Modo prompt**: interpretador puro testado + paleta com foco preso.
8. **SEO**: metadados, OG gerada, JSON-LD, sitemap, robots, ícones.
9. **Verificação**: typecheck, lint, testes, build; navegador em 1440 px e 390 px, links,
   console, Lighthouse.
10. **Commit** na `main` (sem push) e resumo com placeholders.
