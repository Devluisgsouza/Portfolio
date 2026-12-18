/**
 * Onde o card está na horizontal conforme o progresso do passo dele (0..1):
 * 1 = fora da tela, à direita; 0 = no lugar, parado para leitura; -1 = fora, à esquerda.
 */
export const ENTRADA = 0.2;
export const SAIDA = 0.8;

export function deslocamento(p: number): number {
  if (p < ENTRADA) {
    const falta = 1 - Math.max(p, 0) / ENTRADA;
    return falta * falta;
  }
  if (p > SAIDA) {
    const foi = (Math.min(p, 1) - SAIDA) / (1 - SAIDA);
    return -foi * foi;
  }
  return 0;
}

/**
 * O card dentro do `Deslizante` já chega deslizando: anula o "subir e aparecer" do `Revelar`.
 * Mora aqui, e não no componente: constante de arquivo "use client" não chega como texto no servidor.
 */
export const SEM_SUBIR = "estreita:jornada:opacity-100! estreita:jornada:transform-none!";
