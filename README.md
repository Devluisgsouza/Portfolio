# Portfólio · Luis Guilherme de Souza

Site pessoal de desenvolvedor especialista em IA. Next.js (exportação estática), Tailwind v4, Motion, Lenis e Three.js.

## Rodar

```bash
pnpm install
pnpm dev          # desenvolvimento em http://localhost:3000
pnpm build        # gera o site estático em out/
pnpm start        # serve out/ localmente
pnpm lint && pnpm typecheck && pnpm test
```

Deploy na Vercel: comando `pnpm build`, pasta publicada `out`. O `vercel.json` dá à imagem de compartilhamento
(`/opengraph-image`, sem extensão no export) o tipo `image/png`.

## Onde editar o conteúdo

Todo texto e dado fica em `src/conteudo/`:

| Arquivo | O quê |
|---|---|
| `perfil.ts` | nome, especialidade, frase do topo, dados do "Sobre", crédito do rodapé, URL do site |
| `projetos.ts` | case da Luguys (passos) e o Vitto. Os projetos de demonstração ficam em luguys.com.br |
| `habilidades.ts` | categorias e tecnologias, com o ícone e onde cada uma foi usada |
| `processo.ts` | etapas de "Como eu trabalho com IA" |
| `contato.ts` | e-mail, WhatsApp, GitHub, LinkedIn |

Os testes em `src/conteudo/conteudo.test.ts` conferem a ordem dos projetos, se as imagens existem e outras regras do conteúdo.

## Imagens

- **Prints dos projetos**: `pnpm assets:projetos` abre cada site num Chrome sem login e grava WebP em `public/imagens/projetos/`.
- **Ícones das habilidades**: SVGs em `public/imagens/icones/`, um por `icone` de `habilidades.ts` (o teste confere). Vêm dos pacotes abertos skill-icons (MIT), logos e simple-icons (CC0), sobre um quadrado `#242938`.
- **Retrato**: `scripts/tratar-foto.py` gera o recorte e o mapa de partículas em `public/imagens/retrato/` a partir da foto original (que não vai para o repositório). Precisa de Python com `pillow`, `numpy` e `rembg`:

  ```bash
  python scripts/tratar-foto.py images/EuPerfil.jpg public/imagens/retrato
  ```

## Detalhes

- `Ctrl K` (ou `/`) abre o modo prompt: pergunte sobre projetos, tecnologias ou contato.
- Tente `sudo` no modo prompt.
