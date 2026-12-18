# Plano: Luguys como projeto principal

Spec: `docs/superpowers/specs/2026-12-18-luguys-principal.md`.

## Decisões de implementação

- **Trechos**: `luguys-<passo>` ×5 e `projeto-vitto`. Os tipos de estação passam a ser `case` (era `vitto`) e `projeto`.
- **`Deslizante`** envolve o card. Em tela estreita com a jornada:
  - o palco `sticky` mora numa faixa absoluta que passa 50dvh acima e abaixo do passo, então um palco solta no instante em que o seguinte prende, sem rolagem vazia entre dois cards;
  - o progresso é medido pelo centro da tela, a mesma conta da câmera, então o card está parado quando a cena assenta;
  - o palco recorta com `overflow-x: clip` (não cria área de rolagem, o `sticky` continua valendo).
- **Processo em tela estreita**: título, 5 passos e uma sobra para a câmera voar. O miolo (`data-miolo`) é medido e levado para a faixa 0,15..0,85 do trecho, a mesma que acende as etapas na cena.
- **Pouso**: `data-pouso-estreito` para o menu parar no título da Luguys, e não já no card.

## Passos

1. Prints da Luguys no ar e ícones em `public/imagens/`.
2. `src/conteudo/` e testes de conteúdo.
3. Estações, trilho, cena, mapa e modo prompt, com testes.
4. `deslize.ts` (conta pura, testada) e `Deslizante.tsx`; case, projetos e processo.
5. `VidroLiquido.tsx`, tokens e navegação.
6. Habilidades e rodapé.
7. README, descrição do site, preloader.
8. Testes, tipos, lint e build; medir os cards num navegador em 390×844.
