# Luguys como projeto principal, vidro líquido, cards deslizantes e ícones

Data: 2026-12-18 · Substitui, no que conflitar, `2026-12-04-jornada-3d.md` (percurso, projetos e habilidades).

## Por quê

O portfólio passa a ter uma hierarquia só: a Luguys é o trabalho principal, o Vitto é o segundo, e os projetos de demonstração moram no site da Luguys, sem cópia aqui.

## Decisões (aprovadas)

1. **Luguys em case de 5 passos**, no lugar e no formato que eram do Vitto: problema, modelos por segmento, simulador, como a IA construiu e demonstrações. O último passo diz que todos os projetos de demonstração estão em `luguys.com.br` e leva até `#portfolio`.
2. **Vitto em uma parada só**, com card e "Detalhes". A âncora `#vitto` continua valendo.
3. **Saem** Coloproctologia, Camila Lichand, Weather City, Chat FURIA e Costs, com textos e imagens, e a estação `travessia`.
4. **Navbar em vidro líquido**, o mesmo componente da Luguys com tokens lavanda. Refração só no Chromium do computador; Safari e Firefox recebem vidro fosco; no celular, sem desfoque, porque o 3D atrás é redesenhado a cada quadro.
5. **Cards da jornada em tela estreita** (passos da Luguys, Vitto e etapas do Processo): entram pela direita, param e saem pela esquerda, presos à rolagem. Habilidades, Sobre e Contato não mudam.
   - Feito com Motion. Descartado: `animation-timeline` em CSS, sem suporte em iPhones mais antigos.
   - Sem 3D ou com "reduzir movimento": empilhados e parados.
6. **Habilidades com ícones** coloridos em quadradinhos, como nos READMEs do GitHub. Sem logo, o nome escrito. SVGs locais.
   - "Usado em" não cita projeto removido. O que só existia neles diz "Projetos anteriores".
7. **Rodapé**: "Desenvolvido por Luguys · CNPJ 69.641.175/0001-84", discreto e sem link.

## Regras do conteúdo

- Nada inventado: os modelos da Luguys são demonstrativos, não clientes. Só o Vitto é "em uso real".
- Sem número de modelos no texto: a lista cresce no site da Luguys.
