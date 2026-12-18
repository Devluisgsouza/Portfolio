/**
 * Shaders da jornada. Cores sempre da paleta Lavender (uniforms), nunca cruas no GLSL.
 * Todos terminam com <colorspace_fragment> para sair certo com ou sem pós-processamento.
 */

/**
 * Silêncio: apaga o que a câmera vê por trás (ou na frente) do retrato da abertura,
 * para as estrelas mais fortes não brigarem com o rosto. Medido em ângulo a partir da câmera,
 * então vale para pontos a qualquer distância na mesma direção.
 */
const silencio = /* glsl */ `
  uniform vec3 uSilCentro;
  uniform float uSilRaio;
  uniform float uSilForca;
  float silencio(vec3 p) {
    if (uSilForca <= 0.0) return 1.0;
    vec3 a = normalize(p - cameraPosition);
    vec3 c = normalize(uSilCentro - cameraPosition);
    float ang = acos(clamp(dot(a, c), -1.0, 1.0));
    return 1.0 - uSilForca * 0.92 * (1.0 - smoothstep(uSilRaio * 0.8, uSilRaio * 1.25, ang));
  }
`;

/** Oscilação leve de cada neurônio e a esfera do `sudo` (Fibonacci pelo índice). */
const comum = /* glsl */ `
  uniform float uTempo;
  uniform float uSudo;
  uniform float uTotal;
  uniform vec3 uCentroSudo;

  vec3 respirar(vec3 p, float sorte) {
    return p + vec3(sin(uTempo * 0.4 + sorte * 40.0), cos(uTempo * 0.33 + sorte * 30.0), sin(uTempo * 0.27 + sorte * 20.0)) * 0.45;
  }

  vec3 esfera(float i) {
    float y = 1.0 - 2.0 * i / max(uTotal - 1.0, 1.0);
    float r = sqrt(max(0.0, 1.0 - y * y));
    float th = i * 2.39996323;
    vec3 s = vec3(cos(th) * r, y, sin(th) * r) * 24.0;
    float a = uTempo * 0.3;
    s.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * s.xz;
    return uCentroSudo + s;
  }

  vec3 lugar(vec3 p, float sorte, float indice) {
    return mix(respirar(p, sorte), esfera(indice), uSudo);
  }
`;

export const neuronioVertice = /* glsl */ `
  ${comum}
  ${silencio}
  attribute float aBrilho;
  attribute float aProgresso;
  attribute float aGrupo;
  attribute float aIndice;
  attribute float aSorte;
  uniform float uProgresso;
  uniform float uEscala;
  uniform float uTeto;
  uniform float uTamanho;
  uniform float uGrupo;
  uniform float uFocoGrupo;
  varying float vBrilho;
  varying float vAlfa;

  void main() {
    vec3 p = lugar(position, aSorte, aIndice);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float b = aBrilho;
    // O caminho já percorrido fica mais aceso, e uma onda acompanha o visitante.
    b += step(aProgresso, uProgresso) * 0.12;
    b += exp(-pow((aProgresso - uProgresso) * 2.5, 2.0)) * 0.3;
    // Aglomerado de habilidades em foco.
    float foco = aGrupo >= 0.0 && abs(aGrupo - uGrupo) < 0.5 ? uFocoGrupo : 0.0;
    b += foco * 0.9 + uSudo * 0.35;
    float prof = -mv.z;
    // Some perto da câmera (não vira borrão) e esmaece bem longe.
    vAlfa = smoothstep(2.0, 12.0, prof) * (1.0 - smoothstep(600.0, 2400.0, prof) * 0.5);
    float sil = silencio(p);
    vAlfa *= sil;
    vBrilho = clamp(b, 0.0, 1.6) * sil;
    gl_PointSize = clamp(uTamanho * (0.55 + vBrilho * 1.3) * uEscala / prof, 1.0, 36.0 * uTeto);
    gl_Position = projectionMatrix * mv;
  }
`;

export const neuronioFragmento = /* glsl */ `
  uniform vec3 uEscura;
  uniform vec3 uMedia;
  uniform vec3 uClara;
  varying float vBrilho;
  varying float vAlfa;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float nucleo = smoothstep(0.5, 0.0, d);
    vec3 cor = mix(uEscura, uMedia, clamp(vBrilho, 0.0, 1.0));
    cor = mix(cor, uClara, clamp(vBrilho - 0.85, 0.0, 1.0));
    gl_FragColor = vec4(cor, nucleo * nucleo * vAlfa * (0.3 + vBrilho * 0.7));
    #include <colorspace_fragment>
  }
`;

export const sinapseVertice = /* glsl */ `
  ${comum}
  ${silencio}
  attribute float aLado;
  attribute float aProgresso;
  attribute float aCaminho;
  attribute float aSorte;
  attribute float aSorteNo;
  attribute float aIndice;
  varying float vLado;
  varying float vProgresso;
  varying float vCaminho;
  varying float vSorte;
  varying float vAlfa;
  void main() {
    vec3 p = lugar(position, aSorteNo, aIndice);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float prof = -mv.z;
    vAlfa = smoothstep(2.0, 14.0, prof) * (1.0 - smoothstep(700.0, 2600.0, prof) * 0.4) * silencio(p);
    vLado = aLado;
    vProgresso = aProgresso;
    vCaminho = aCaminho;
    vSorte = aSorte;
    gl_Position = projectionMatrix * mv;
  }
`;

export const sinapseFragmento = /* glsl */ `
  uniform float uTempo;
  uniform float uProgresso;
  uniform float uSudo;
  uniform vec3 uEscura;
  uniform vec3 uClara;
  varying float vLado;
  varying float vProgresso;
  varying float vCaminho;
  varying float vSorte;
  varying float vAlfa;
  void main() {
    float i = 0.025 + vCaminho * 0.05;
    // Pulsos viajando por parte das sinapses.
    float fase = fract(uTempo * 0.22 + vSorte);
    float pulsa = step(fract(vSorte * 7.31), 0.35);
    i += smoothstep(0.14, 0.0, abs(vLado - fase)) * pulsa * 0.55;
    // Trilha: o caminho já percorrido acende.
    float percorrido = vCaminho * step(vProgresso, uProgresso);
    i += percorrido * (0.45 + 0.35 * exp(-pow((uProgresso - vProgresso) * 1.5, 2.0)));
    i += uSudo * (0.25 + 0.4 * pulsa);
    vec3 cor = mix(uEscura, uClara, clamp(i, 0.0, 1.0));
    gl_FragColor = vec4(cor, clamp(i, 0.0, 1.0) * vAlfa);
    #include <colorspace_fragment>
  }
`;

/** Marcos: nós grandes (Vitto e seus passos, estações, etapas do processo). */
export const marcoVertice = /* glsl */ `
  ${silencio}
  attribute float aTamanho;
  attribute float aChave;
  attribute float aEtapa;
  uniform float uProgresso;
  uniform float uEtapa;
  uniform float uEscala;
  uniform float uTeto;
  uniform float uTempo;
  varying float vAtivo;
  varying float vAlfa;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float ativo = aEtapa >= 0.0
      ? clamp(uEtapa - aEtapa, 0.0, 1.0)
      : 1.0 - smoothstep(0.3, 0.7, abs(uProgresso - aChave - 0.5));
    vAtivo = ativo;
    float prof = -mv.z;
    vAlfa = smoothstep(2.0, 10.0, prof) * silencio(position);
    float respira = 1.0 + sin(uTempo * 1.6 + aChave) * 0.06;
    gl_PointSize = clamp(aTamanho * (0.7 + ativo * 0.6) * respira * uEscala / prof, 2.0, 120.0 * uTeto);
    gl_Position = projectionMatrix * mv;
  }
`;

export const marcoFragmento = /* glsl */ `
  uniform vec3 uMedia;
  uniform vec3 uClara;
  varying float vAtivo;
  varying float vAlfa;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float halo = smoothstep(0.5, 0.0, d);
    float nucleo = smoothstep(0.16, 0.06, d);
    vec3 cor = mix(uMedia, uClara, nucleo + vAtivo * 0.3);
    gl_FragColor = vec4(cor, (halo * halo * (0.25 + vAtivo * 0.5) + nucleo * (0.45 + vAtivo * 0.55)) * vAlfa);
    #include <colorspace_fragment>
  }
`;

export const ligacaoMarcoVertice = /* glsl */ `
  attribute float aLado;
  attribute float aChave;
  attribute float aEtapa;
  varying float vLado;
  varying float vChave;
  varying float vEtapa;
  void main() {
    vLado = aLado;
    vChave = aChave;
    vEtapa = aEtapa;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ligacaoMarcoFragmento = /* glsl */ `
  uniform float uProgresso;
  uniform float uEtapa;
  uniform vec3 uEscura;
  uniform vec3 uClara;
  varying float vLado;
  varying float vChave;
  varying float vEtapa;
  void main() {
    float i;
    if (vEtapa >= 0.0) {
      // Fila do processo: a luz avança de uma etapa para a próxima.
      float cheio = clamp(uEtapa - vEtapa, 0.0, 1.0);
      i = 0.12 + step(vLado, cheio) * 0.75;
    } else {
      // Raios do Vitto: acende o do passo ativo.
      float ativo = 1.0 - smoothstep(0.3, 0.7, abs(uProgresso - vChave - 0.5));
      i = 0.1 + ativo * 0.7 * smoothstep(0.0, 0.25, vLado);
    }
    vec3 cor = mix(uEscura, uClara, clamp(i, 0.0, 1.0));
    gl_FragColor = vec4(cor, clamp(i, 0.0, 1.0));
    #include <colorspace_fragment>
  }
`;

/** Tela de projeto: print com cantos arredondados, troca suave entre dois prints e borda de luz. */
export const telaVertice = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const telaFragmento = /* glsl */ `
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uAspA;
  uniform float uAspB;
  uniform float uTemA;
  uniform float uTemB;
  uniform float uMistura;
  uniform float uOpacidade;
  uniform float uAspTela;
  uniform vec3 uFundo;
  uniform vec3 uBorda;
  varying vec2 vUv;
  // Escolhe uma versão um pouco maior do print do que a automática: letra pequena sai mais nítida.
  #define NITIDEZ -0.6

  // Print largo: cobre a tela alinhado ao topo. Print de celular: inteiro, no centro.
  vec4 amostrar(sampler2D t, float asp, float tem, vec2 uv) {
    if (tem < 0.5) return vec4(uFundo, 1.0);
    if (asp < 1.0) {
      float w = asp / uAspTela;
      float x = (uv.x - 0.5) / w + 0.5;
      if (x < 0.0 || x > 1.0) return vec4(uFundo, 1.0);
      return texture2D(t, vec2(x, uv.y), NITIDEZ);
    }
    // Mais alto que a tela: cobre a largura e corta embaixo. Mais largo: corta os lados.
    if (asp < uAspTela) return texture2D(t, vec2(uv.x, 1.0 - (1.0 - uv.y) * (asp / uAspTela)), NITIDEZ);
    return texture2D(t, vec2(0.5 + (uv.x - 0.5) * (uAspTela / asp), uv.y), NITIDEZ);
  }

  float caixa(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspTela, 1.0);
    float d = caixa(p, vec2(uAspTela * 0.5, 0.5), 0.045);
    if (d > 0.0) discard;
    // O canvas não tem antisserrilhado: o contorno se suaviza aqui.
    float contorno = smoothstep(0.0, -1.5 * fwidth(d), d);
    vec4 a = amostrar(uTexA, uAspA, uTemA, vUv);
    vec4 b = amostrar(uTexB, uAspB, uTemB, vUv);
    vec3 cor = mix(a.rgb, b.rgb, uMistura);
    // Fio de luz na borda.
    float borda = smoothstep(-0.012, 0.0, d);
    cor = mix(cor, uBorda, borda * 0.8);
    gl_FragColor = vec4(cor, uOpacidade * contorno);
    #include <colorspace_fragment>
  }
`;

/** Retrato: monta, foge do mouse e se desfaz na rede (ou se recompõe a partir dela). */
export const retratoVertice = /* glsl */ `
  attribute vec3 aInicio;
  attribute vec3 aRede;
  attribute float aBrilho;
  attribute float aSorte;
  uniform float uTempo;
  uniform float uMontagem;
  uniform float uDesfazer;
  uniform vec3 uMouse;
  uniform float uForca;
  uniform float uEscala;
  uniform float uTeto;
  uniform float uTamanho;
  varying float vBrilho;
  varying float vAlfa;

  float suave(float t) { return 1.0 - pow(1.0 - clamp(t, 0.0, 1.0), 3.0); }

  void main() {
    float m = suave(uMontagem * 1.5 - aSorte * 0.5);
    vec3 p = mix(aInicio, position, m);
    p.z += sin(uTempo * 0.9 + aSorte * 6.2831) * 0.18;

    // O cursor empurra os pontos para fora de um raio.
    vec2 d = p.xy - uMouse.xy;
    float empurra = smoothstep(3.6, 0.0, length(d)) * uForca * (1.0 - uDesfazer);
    p.xy += normalize(d + 0.0001) * empurra * 2.2;
    p.z += empurra * 2.8;

    // Desfazer: cada ponto parte num momento, rumo a um neurônio da rede.
    float k = suave(uDesfazer * 1.6 - aSorte * 0.6);
    p = mix(p, aRede, k);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vBrilho = aBrilho;
    vAlfa = mix(0.35, 1.0, m) * smoothstep(1.5, 8.0, -mv.z);
    gl_PointSize = clamp(uTamanho * (0.7 + aBrilho * 1.1 + empurra) * uEscala / -mv.z, 1.0, 16.0 * uTeto);
    gl_Position = projectionMatrix * mv;
  }
`;

export const retratoFragmento = /* glsl */ `
  uniform vec3 uEscura;
  uniform vec3 uMedia;
  uniform vec3 uClara;
  uniform float uOpacidade;
  varying float vBrilho;
  varying float vAlfa;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    vec3 cor = vBrilho < 0.6 ? mix(uEscura, uMedia, vBrilho / 0.6) : mix(uMedia, uClara, (vBrilho - 0.6) / 0.4);
    gl_FragColor = vec4(cor * 0.85, smoothstep(0.5, 0.2, d) * vAlfa * uOpacidade * 0.85);
    #include <colorspace_fragment>
  }
`;
