/**
 * Retrato em partículas (Three.js). Módulo carregado sob demanda pelo hero.
 * Lê /imagens/retrato/mapa.png (R = brilho, A = presença) e cria um ponto por pixel.
 * Os pontos se montam ao chegar, fogem do cursor e voltam. `sudo()` vira uma rede neural.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LineBasicMaterial,
  LineSegments,
  NormalBlending,
  OrthographicCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";

const LADO = 180; // tamanho do mapa em pixels = unidades do mundo
const DURACAO_MONTAGEM = 2.4;
const DURACAO_SUDO = 7;

const vertice = /* glsl */ `
  attribute vec3 aAlvo;
  attribute vec3 aInicio;
  attribute vec3 aRede;
  attribute float aBrilho;
  attribute float aSorte;
  uniform float uTempo;
  uniform float uMontagem;
  uniform float uRede;
  uniform vec2 uMouse;
  uniform float uForca;
  uniform float uEscala;
  varying float vBrilho;
  varying float vAlfa;

  float suave(float t) { return 1.0 - pow(1.0 - clamp(t, 0.0, 1.0), 3.0); }

  void main() {
    float m = suave(uMontagem * 1.5 - aSorte * 0.5);
    vec3 p = mix(aInicio, aAlvo, m);

    // Respiração: cada ponto oscila um pouco, fora de fase.
    p.z += sin(uTempo * 0.9 + aSorte * 6.2831) * 1.2;
    p.xy += vec2(sin(uTempo * 0.6 + aSorte * 40.0), cos(uTempo * 0.5 + aSorte * 30.0)) * 0.18;

    // Rede neural (easter egg): esfera girando.
    float ang = uTempo * 0.35;
    vec3 r = aRede;
    r.xz = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * r.xz;
    p = mix(p, r, suave(uRede));

    // O cursor empurra os pontos para fora de um raio.
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float empurra = smoothstep(26.0, 0.0, dist) * uForca;
    p.xy += normalize(d + 0.0001) * empurra * 16.0;
    p.z += empurra * 20.0;

    vBrilho = aBrilho;
    vAlfa = mix(0.35, 1.0, m);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = (0.9 + aBrilho * 1.9 + empurra * 1.5) * uEscala;
  }
`;

const fragmento = /* glsl */ `
  uniform vec3 uEscura;
  uniform vec3 uMedia;
  uniform vec3 uClara;
  varying float vBrilho;
  varying float vAlfa;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    vec3 cor = vBrilho < 0.6 ? mix(uEscura, uMedia, vBrilho / 0.6) : mix(uMedia, uClara, (vBrilho - 0.6) / 0.4);
    gl_FragColor = vec4(cor, smoothstep(0.5, 0.2, d) * vAlfa);
  }
`;

async function lerMapa(url: string) {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = LADO;
  c.height = LADO;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas 2d indisponível");
  ctx.drawImage(img, 0, 0, LADO, LADO);
  return ctx.getImageData(0, 0, LADO, LADO).data;
}

/** Pontos numa esfera (distribuição de Fibonacci). */
function pontoNaEsfera(i: number, total: number, raio: number) {
  const y = 1 - (i / (total - 1)) * 2;
  const r = Math.sqrt(1 - y * y);
  const theta = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(theta) * r * raio, y * raio, Math.sin(theta) * r * raio] as const;
}

export type CenaRetrato = { sudo: () => void; destruir: () => void };

export async function criarCena(canvas: HTMLCanvasElement, mapaUrl: string): Promise<CenaRetrato> {
  const dados = await lerMapa(mapaUrl);

  // Um ponto por pixel presente na foto.
  const alvo: number[] = [];
  const brilho: number[] = [];
  for (let y = 0; y < LADO; y++) {
    for (let x = 0; x < LADO; x++) {
      const i = (y * LADO + x) * 4;
      if (dados[i + 3]! < 140) continue;
      const v = dados[i]! / 255;
      alvo.push(x - LADO / 2 + (Math.random() - 0.5) * 0.6, LADO / 2 - y + (Math.random() - 0.5) * 0.6, (v - 0.5) * 8);
      brilho.push(v);
    }
  }
  const total = brilho.length;
  const inicio = new Float32Array(total * 3);
  const rede = new Float32Array(total * 3);
  const sorte = new Float32Array(total);
  for (let i = 0; i < total; i++) {
    // Começam espalhados num disco largo e profundo.
    const a = Math.random() * Math.PI * 2;
    const raio = 60 + Math.random() * 160;
    inicio.set([Math.cos(a) * raio, Math.sin(a) * raio * 0.7, (Math.random() - 0.5) * 300], i * 3);
    const [sx, sy, sz] = pontoNaEsfera(i, total, 62);
    const ruido = 1 + (Math.random() - 0.5) * 0.12;
    rede.set([sx * ruido, sy * ruido, sz * ruido], i * 3);
    sorte[i] = Math.random();
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(alvo), 3));
  geo.setAttribute("aAlvo", new BufferAttribute(new Float32Array(alvo), 3));
  geo.setAttribute("aInicio", new BufferAttribute(inicio, 3));
  geo.setAttribute("aRede", new BufferAttribute(rede, 3));
  geo.setAttribute("aBrilho", new BufferAttribute(new Float32Array(brilho), 1));
  geo.setAttribute("aSorte", new BufferAttribute(sorte, 1));

  const uniforms = {
    uTempo: { value: 0 },
    uMontagem: { value: 0 },
    uRede: { value: 0 },
    uMouse: { value: new Vector2(9999, 9999) },
    uForca: { value: 0 },
    uEscala: { value: 1 },
    uEscura: { value: new Color("#6c44d9") },
    uMedia: { value: new Color("#bca6ff") },
    uClara: { value: new Color("#f5f2ff") },
  };
  const material = new ShaderMaterial({
    vertexShader: vertice,
    fragmentShader: fragmento,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
  });
  const pontos = new Points(geo, material);
  pontos.frustumCulled = false;

  // Linhas da rede neural: ligam vizinhos na esfera; só aparecem no easter egg.
  const nLinhas = 900;
  const linhas = new Float32Array(nLinhas * 6);
  for (let k = 0; k < nLinhas; k++) {
    const a = Math.floor(Math.random() * total);
    const b = Math.min(total - 1, a + 1 + Math.floor(Math.random() * 40));
    linhas.set([rede[a * 3]!, rede[a * 3 + 1]!, rede[a * 3 + 2]!, rede[b * 3]!, rede[b * 3 + 1]!, rede[b * 3 + 2]!], k * 6);
  }
  const geoLinhas = new BufferGeometry();
  geoLinhas.setAttribute("position", new BufferAttribute(linhas, 3));
  const matLinhas = new LineBasicMaterial({ color: "#9671f6", transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  const malha = new LineSegments(geoLinhas, matLinhas);

  const cena = new Scene();
  cena.add(pontos, malha);
  const camera = new OrthographicCamera(-100, 100, 100, -100, -500, 500);
  camera.position.z = 200;

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);

  const ajustar = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    // O retrato (LADO x LADO) ocupa o lado menor da tela, com folga.
    const meia = (LADO / 2) * 1.04;
    const asp = w / h;
    camera.left = asp >= 1 ? -meia * asp : -meia;
    camera.right = asp >= 1 ? meia * asp : meia;
    camera.top = asp >= 1 ? meia : meia / asp;
    camera.bottom = asp >= 1 ? -meia : -meia / asp;
    camera.updateProjectionMatrix();
    uniforms.uEscala.value = (Math.min(w, h) / LADO) * dpr * 0.95;
  };
  ajustar();
  const ro = new ResizeObserver(ajustar);
  ro.observe(canvas);

  // Mouse em coordenadas do mundo, com chegada e saída suaves.
  const mouseAlvo = new Vector2(9999, 9999);
  let forcaAlvo = 0;
  const aoMover = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    mouseAlvo.set(camera.left + nx * (camera.right - camera.left), camera.top - ny * (camera.top - camera.bottom));
    forcaAlvo = nx > -0.1 && nx < 1.1 && ny > -0.1 && ny < 1.1 ? 1 : 0;
  };
  window.addEventListener("pointermove", aoMover, { passive: true });

  // Só anima enquanto estiver visível.
  let visivel = true;
  const io = new IntersectionObserver(([e]) => {
    visivel = Boolean(e?.isIntersecting);
    if (visivel) iniciarLoop();
  });
  io.observe(canvas);
  const aoMudarAba = () => {
    if (!document.hidden) iniciarLoop();
  };
  document.addEventListener("visibilitychange", aoMudarAba);

  let quadro = 0;
  let rodando = false;
  let anterior = performance.now();
  let sudoAte = 0;
  const t0 = performance.now();

  const desenhar = (agora: number) => {
    if (!visivel || document.hidden) {
      rodando = false;
      return;
    }
    const dt = Math.min((agora - anterior) / 1000, 0.05);
    anterior = agora;
    const t = (agora - t0) / 1000;
    uniforms.uTempo.value = t;
    uniforms.uMontagem.value = Math.min(t / DURACAO_MONTAGEM, 1);
    uniforms.uMouse.value.lerp(mouseAlvo, 1 - Math.pow(0.0001, dt));
    uniforms.uForca.value += (forcaAlvo - uniforms.uForca.value) * (1 - Math.pow(0.002, dt));
    const redeAlvo = agora < sudoAte ? 1 : 0;
    uniforms.uRede.value += (redeAlvo - uniforms.uRede.value) * (1 - Math.pow(0.05, dt));
    matLinhas.opacity = Math.max(0, uniforms.uRede.value - 0.6) * 0.9;
    malha.rotation.y = t * 0.35;
    renderer.render(cena, camera);
    quadro = requestAnimationFrame(desenhar);
  };
  function iniciarLoop() {
    if (rodando) return;
    rodando = true;
    anterior = performance.now();
    quadro = requestAnimationFrame(desenhar);
  }
  iniciarLoop();

  return {
    sudo: () => {
      sudoAte = performance.now() + DURACAO_SUDO * 1000;
    },
    destruir: () => {
      cancelAnimationFrame(quadro);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", aoMover);
      document.removeEventListener("visibilitychange", aoMudarAba);
      geo.dispose();
      material.dispose();
      geoLinhas.dispose();
      matLinhas.dispose();
      renderer.dispose();
    },
  };
}
