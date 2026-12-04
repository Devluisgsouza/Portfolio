/**
 * Etapas acesas do processo (0..5) a partir do progresso local do trecho.
 * Usado pela cena (luz na fila de nós) e pelo HTML (etapa em destaque), para andarem juntos.
 * Fica num arquivo próprio, sem `three`, para o HTML não carregar a biblioteca 3D.
 */
export function etapaDoProgresso(local: number, etapas = 5): number {
  return Math.min(Math.max((local - 0.15) / 0.7, 0), 1) * etapas;
}
