/**
 * A cena da jornada: junta rede, marcos, telas e retratos, e move a câmera pelo trilho.
 * Carregada sob demanda (o `three` não entra no carregamento inicial da página).
 * A cada quadro pergunta à página em que ponto da rolagem o visitante está (`medir`).
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  LineSegments,
  PerspectiveCamera,
  Plane,
  Points,
  Ray,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { categorias } from "@/conteudo/habilidades";
import { luguys, passosLuguys, projetos } from "@/conteudo/projetos";
import type { Imagem } from "@/conteudo/tipos";
import { ESTACOES, RETRATO, indiceDe, type Vetor } from "./estacoes";
import { LIMITE_QUADRO_MS, mediana } from "./nivel";
import { centrosAglomerados, gerarRede, sorteador, type Nivel } from "./rede";
import { criarRetrato, lerMapa } from "./retrato";
import {
  ligacaoMarcoFragmento,
  ligacaoMarcoVertice,
  marcoFragmento,
  marcoVertice,
  neuronioFragmento,
  neuronioVertice,
  sinapseFragmento,
  sinapseVertice,
} from "./sombreadores";
import { criarTelas, type FonteTela } from "./telas";
import { FOV, etapaDoProgresso, poseNoProgresso, poses, type Pose } from "./trilho";

export type MotivoFalha = "lento" | "contexto";

export type OpcoesCena = {
  nivel: Nivel;
  /** Progresso global atual (lido do DOM a cada quadro). */
  medir: () => number;
  aoPrimeiroQuadro: () => void;
  aoFalhar: (motivo: MotivoFalha) => void;
  /**
   * Onde a foto do Sobre está na tela agora (px da janela). O retrato em partículas é
   * colocado exatamente ali, do mesmo tamanho, para a foto nascer em cima dele.
   */
  alvoRetrato?: () => { x: number; y: number; largura: number; altura: number } | null;
};

export type Cena = {
  sudo: () => void;
  focarAglomerado: (indice: number) => void;
  /** Slug do projeto cuja tela está sob o ponto (clientX, clientY), se houver. */
  telaEm: (x: number, y: number) => string | null;
  destruir: () => void;
};

const COR = {
  fundo: new Color("#0b0718"),
  superficie: new Color("#120c24"),
  escura: new Color("#4b2e83"),
  media: new Color("#9671f6"),
  clara: new Color("#f5f2ff"),
  lav300: new Color("#bca6ff"),
};

const PARADO = new Vector2();

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/** Etapas do processo, na fila de nós. */
const ETAPAS = 5;
/** O máximo que o aparelho oferecer, até 16 (o three limita sozinho). */
const ANISOTROPIA = 16;

const url = (img: Imagem, nivel: Nivel) => {
  // Celular: até 1440 px, o bastante para a tela dele sem pesar na memória de vídeo.
  const w = Math.max(...img.larguras.filter((x) => nivel === "completo" || x <= 1440));
  return { url: `${img.base}-${w}.webp`, aspecto: img.largura / img.altura };
};

export async function criarCena(canvas: HTMLCanvasElement, op: OpcoesCena): Promise<Cena> {
  const completo = op.nivel === "completo";
  const sortear = sorteador(11);
  const iCase = indiceDe(`${luguys.slug}-${passosLuguys[0]!.id}`);
  const iProcesso = indiceDe("processo");
  const iHabilidades = indiceDe("habilidades");
  const iSobre = indiceDe("sobre");
  const habilidades = ESTACOES[iHabilidades]!;

  // ── Rede ──
  const centros = centrosAglomerados(habilidades.no, categorias.length);
  const rede = gerarRede(
    ESTACOES,
    op.nivel,
    centros.map((centro, k) => ({ centro, itens: categorias[k]!.itens.length })),
  );
  const nNeuronios = rede.brilho.length;
  const sorteNo = new Float32Array(nNeuronios).map(() => sortear());
  const indices = new Float32Array(nNeuronios).map((_, i) => i);

  // Silêncio atrás do retrato da abertura (mesmos uniforms em neurônios, sinapses e marcos).
  const silencio = {
    uSilCentro: { value: new Vector3() },
    uSilRaio: { value: 0.2 },
    uSilForca: { value: 0 },
  };
  /** Tamanho máximo dos pontos: acompanha a densidade, para o teto valer o mesmo em pixels de CSS. */
  const uTeto = { value: 1 };
  const comuns = {
    ...silencio,
    uTempo: { value: 0 },
    uSudo: { value: 0 },
    uTotal: { value: nNeuronios },
    uCentroSudo: { value: new Vector3() },
    uProgresso: { value: 0 },
  };

  const geoNeuronios = new BufferGeometry();
  geoNeuronios.setAttribute("position", new BufferAttribute(rede.posicoes, 3));
  geoNeuronios.setAttribute("aBrilho", new BufferAttribute(rede.brilho, 1));
  geoNeuronios.setAttribute("aProgresso", new BufferAttribute(rede.progresso, 1));
  geoNeuronios.setAttribute("aGrupo", new BufferAttribute(rede.grupo, 1));
  geoNeuronios.setAttribute("aIndice", new BufferAttribute(indices, 1));
  geoNeuronios.setAttribute("aSorte", new BufferAttribute(sorteNo, 1));
  const uNeuronios = {
    ...comuns,
    uEscala: { value: 1 },
    uTeto,
    uTamanho: { value: completo ? 0.32 : 0.5 },
    uGrupo: { value: 0 },
    uFocoGrupo: { value: 0 },
    uEscura: { value: COR.escura },
    uMedia: { value: COR.media },
    uClara: { value: COR.clara },
  };
  const neuronios = new Points(
    geoNeuronios,
    new ShaderMaterial({
      vertexShader: neuronioVertice,
      fragmentShader: neuronioFragmento,
      uniforms: uNeuronios,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  neuronios.frustumCulled = false;

  // Sinapses: dois vértices por ligação, com os dados de cada ponta.
  const m = rede.sinapses.length / 2;
  const sPos = new Float32Array(m * 6);
  const sLado = new Float32Array(m * 2);
  const sProg = new Float32Array(m * 2);
  const sCaminho = new Float32Array(m * 2);
  const sSorte = new Float32Array(m * 2);
  const sSorteNo = new Float32Array(m * 2);
  const sIndice = new Float32Array(m * 2);
  for (let k = 0; k < m; k++) {
    const a = rede.sinapses[k * 2]!;
    const b = rede.sinapses[k * 2 + 1]!;
    const sorte = sortear();
    const prog = Math.max(rede.progresso[a]!, rede.progresso[b]!);
    [a, b].forEach((no, lado) => {
      const v = k * 2 + lado;
      sPos.set([rede.posicoes[no * 3]!, rede.posicoes[no * 3 + 1]!, rede.posicoes[no * 3 + 2]!], v * 3);
      sLado[v] = lado;
      sProg[v] = prog;
      sCaminho[v] = rede.caminho[k]!;
      sSorte[v] = sorte;
      sSorteNo[v] = sorteNo[no]!;
      sIndice[v] = no;
    });
  }
  const geoSinapses = new BufferGeometry();
  geoSinapses.setAttribute("position", new BufferAttribute(sPos, 3));
  geoSinapses.setAttribute("aLado", new BufferAttribute(sLado, 1));
  geoSinapses.setAttribute("aProgresso", new BufferAttribute(sProg, 1));
  geoSinapses.setAttribute("aCaminho", new BufferAttribute(sCaminho, 1));
  geoSinapses.setAttribute("aSorte", new BufferAttribute(sSorte, 1));
  geoSinapses.setAttribute("aSorteNo", new BufferAttribute(sSorteNo, 1));
  geoSinapses.setAttribute("aIndice", new BufferAttribute(sIndice, 1));
  const sinapses = new LineSegments(
    geoSinapses,
    new ShaderMaterial({
      vertexShader: sinapseVertice,
      fragmentShader: sinapseFragmento,
      uniforms: { ...comuns, uEscura: { value: COR.escura }, uClara: { value: COR.lav300 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  sinapses.frustumCulled = false;

  // ── Marcos: Luguys e seus passos, estações de projeto, etapas do processo, áreas de habilidade ──
  const marcos: { p: Vetor; tamanho: number; chave: number; etapa: number }[] = [];
  const ligacoes: { a: Vetor; b: Vetor; chave: number; etapa: number }[] = [];
  const atras = (no: Vetor, olhar: Vetor, d: number): Vetor => {
    const v = new Vector3(...olhar).normalize().multiplyScalar(-d).add(new Vector3(...no));
    return [v.x, v.y, v.z];
  };
  const noCase = ESTACOES[iCase]!;
  const centroCase = atras(noCase.no, [0, 0, 1], 4);
  // O nó da Luguys brilha sempre (chave fora do caminho): é o maior da rede.
  marcos.push({ p: centroCase, tamanho: 48, chave: -10, etapa: -1 });
  passosLuguys.forEach((_, k) => {
    const a = -Math.PI / 2 + (k / passosLuguys.length) * Math.PI * 2 + 0.3;
    const p: Vetor = [noCase.no[0] + Math.cos(a) * 27, noCase.no[1] + Math.sin(a) * 17, noCase.no[2] - 7];
    marcos.push({ p, tamanho: 9, chave: iCase + k, etapa: -1 });
    ligacoes.push({ a: centroCase, b: p, chave: iCase + k, etapa: -1 });
  });
  ESTACOES.forEach((e, i) => {
    if (e.tipo === "projeto") marcos.push({ p: atras(e.no, e.olhar, 3), tamanho: 40, chave: i, etapa: -1 });
  });
  const processo = ESTACOES[iProcesso]!;
  const etapasPos: Vetor[] = Array.from({ length: ETAPAS }, (_, k) => [processo.no[0] - 28 + k * 14, processo.no[1], processo.no[2]]);
  etapasPos.forEach((p, k) => {
    marcos.push({ p, tamanho: 8, chave: iProcesso, etapa: k });
    if (k < 4) ligacoes.push({ a: p, b: etapasPos[k + 1]!, chave: iProcesso, etapa: k });
  });
  centros.forEach((p) => marcos.push({ p, tamanho: 12, chave: iHabilidades, etapa: -1 }));

  const geoMarcos = new BufferGeometry();
  geoMarcos.setAttribute("position", new BufferAttribute(Float32Array.from(marcos.flatMap((x) => [...x.p])), 3));
  geoMarcos.setAttribute("aTamanho", new BufferAttribute(Float32Array.from(marcos.map((x) => x.tamanho)), 1));
  geoMarcos.setAttribute("aChave", new BufferAttribute(Float32Array.from(marcos.map((x) => x.chave)), 1));
  geoMarcos.setAttribute("aEtapa", new BufferAttribute(Float32Array.from(marcos.map((x) => x.etapa)), 1));
  const uMarcos = {
    ...silencio,
    uProgresso: comuns.uProgresso,
    uTempo: comuns.uTempo,
    uEtapa: { value: 0 },
    uEscala: { value: 1 },
    uTeto,
    uMedia: { value: COR.media },
    uClara: { value: COR.clara },
  };
  const pontosMarcos = new Points(
    geoMarcos,
    new ShaderMaterial({
      vertexShader: marcoVertice,
      fragmentShader: marcoFragmento,
      uniforms: uMarcos,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  pontosMarcos.frustumCulled = false;

  const geoLigacoes = new BufferGeometry();
  geoLigacoes.setAttribute("position", new BufferAttribute(Float32Array.from(ligacoes.flatMap((l) => [...l.a, ...l.b])), 3));
  geoLigacoes.setAttribute("aLado", new BufferAttribute(Float32Array.from(ligacoes.flatMap(() => [0, 1])), 1));
  geoLigacoes.setAttribute("aChave", new BufferAttribute(Float32Array.from(ligacoes.flatMap((l) => [l.chave, l.chave])), 1));
  geoLigacoes.setAttribute("aEtapa", new BufferAttribute(Float32Array.from(ligacoes.flatMap((l) => [l.etapa, l.etapa])), 1));
  const linhasMarcos = new LineSegments(
    geoLigacoes,
    new ShaderMaterial({
      vertexShader: ligacaoMarcoVertice,
      fragmentShader: ligacaoMarcoFragmento,
      uniforms: { uProgresso: comuns.uProgresso, uEtapa: uMarcos.uEtapa, uEscura: { value: COR.escura }, uClara: { value: COR.lav300 } },
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    }),
  );
  linhasMarcos.frustumCulled = false;

  // ── Telas ──
  const fontes: FonteTela[] = [
    {
      slug: luguys.slug,
      no: noCase.no,
      estacoes: passosLuguys.map((p) => indiceDe(`${luguys.slug}-${p.id}`)),
      imagens: passosLuguys.map((p) => url(p.imagem, op.nivel)),
    },
    ...projetos.map((p) => {
      const i = indiceDe(`projeto-${p.slug}`);
      return { slug: p.slug, no: ESTACOES[i]!.no, estacoes: [i], imagens: [url(p.capa, op.nivel)] };
    }),
  ];
  const telas = criarTelas(fontes, { fundo: COR.superficie, borda: COR.lav300 }, ANISOTROPIA);

  // ── Retratos (abertura e Sobre) ──
  const mapa = await lerMapa("/imagens/retrato/mapa.png");
  const destinosEntre = (de: number, ate: number) => {
    const lista: number[] = [];
    for (let i = 0; i < nNeuronios; i++) {
      const t = rede.progresso[i]!;
      if (t >= de && t <= ate) lista.push(rede.posicoes[i * 3]!, rede.posicoes[i * 3 + 1]!, rede.posicoes[i * 3 + 2]!);
    }
    return Float32Array.from(lista);
  };
  const coresRetrato = { escura: COR.escura, media: COR.lav300, clara: COR.clara };
  const passo = completo ? 1 : 2;
  const inicio = ESTACOES[0]!;
  const sobre = ESTACOES[iSobre]!;
  const retratoInicio = criarRetrato({
    mapa,
    passo,
    ancora: inicio.no,
    olhar: inicio.olhar,
    destinos: destinosEntre(0.6, iCase + 4),
    sortear,
    cores: coresRetrato,
    tamanho: 0.7,
  });
  const retratoSobre = criarRetrato({
    mapa,
    passo,
    ancora: sobre.no,
    olhar: sobre.olhar,
    destinos: destinosEntre(iSobre - 3, iSobre + 0.5),
    sortear,
    cores: coresRetrato,
    tamanho: 0.7,
  });
  retratoSobre.uniforms.uMontagem.value = 1;

  // ── Renderização ──
  const cena = new Scene();
  cena.add(sinapses, neuronios, linhasMarcos, pontosMarcos, retratoInicio.pontos, retratoSobre.pontos);
  // As telas ficam numa cena à parte, desenhada depois do brilho: prints claros não estouram.
  const cenaTelas = new Scene();
  cenaTelas.add(...telas.meshes);
  const camera = new PerspectiveCamera(FOV, 1, 0.5, 6000);
  const renderer = new WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(COR.fundo, 1);

  let composer: EffectComposer | null = null;
  if (completo) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(cena, camera));
    composer.addPass(new UnrealBloomPass(new Vector2(256, 256), 0.6, 0.45, 0.55));
    composer.addPass(new OutputPass());
    // Medido: com o pós-processamento, a cor de limpeza sai codificada em sRGB duas vezes
    // (#0b0718 vira ~#3b2f5a). Compensamos linearizando-a mais uma vez só neste caminho.
    renderer.setClearColor(COR.fundo.clone().convertSRGBToLinear(), 1);
  }

  let lista: Pose[] = poses(ESTACOES, 1);
  const ajustar = () => {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    // Os prints são desenhados na densidade da janela (até 2x), para ficarem nítidos. No desktop, a rede
    // e o brilho continuam em até 1,5x: são luz difusa e é neles que está o custo.
    const janela = Math.min(window.devicePixelRatio, 2);
    const dpr = completo ? Math.min(janela, 1.5) : janela;
    renderer.setPixelRatio(janela);
    renderer.setSize(w, h, false);
    composer?.setPixelRatio(dpr);
    composer?.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    lista = poses(ESTACOES, camera.aspect);
    // Pixels por unidade do mundo a 1 unidade de distância (tamanho dos pontos em perspectiva).
    const escala = (h * dpr) / (2 * Math.tan(((FOV / 2) * Math.PI) / 180));
    uTeto.value = completo ? 1 : dpr / 1.25;
    retratoInicio.uniforms.uTeto.value = uTeto.value;
    retratoSobre.uniforms.uTeto.value = uTeto.value;
    uNeuronios.uEscala.value = escala;
    uMarcos.uEscala.value = escala;
    retratoInicio.uniforms.uEscala.value = escala;
    retratoSobre.uniforms.uEscala.value = escala;
  };
  ajustar();
  const ro = new ResizeObserver(ajustar);
  ro.observe(canvas);

  // ── Ponteiro ──
  const mouse = new Vector2();
  const mouseSuave = new Vector2();
  let temMouse = false;
  const aoMover = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    temMouse = true;
    mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  };
  window.addEventListener("pointermove", aoMover, { passive: true });

  // ── Estado ──
  let tSuave = op.medir();
  let sudoAte = 0;
  let grupo = 0;
  const pose: Pose = { posicao: new Vector3(), alvo: new Vector3() };
  const desvioAlvo = new Vector3();
  const desvioDesejado = new Vector3();
  const raio = new Ray();
  const plano = new Plane();
  const ponto = new Vector3();
  const direita = new Vector3();
  const cima = new Vector3();

  const mouseNoRetrato = (r: ReturnType<typeof criarRetrato>, dt: number) => {
    let forca = 0;
    if (temMouse && completo) {
      raio.origin.copy(camera.position);
      // O buraco segue o cursor de verdade, sem a suavização da paralaxe: com ela, ficava para trás.
      raio.direction.set(mouse.x, mouse.y, 0.5).unproject(camera).sub(camera.position).normalize();
      plano.setFromNormalAndCoplanarPoint(r.plano.normal, r.plano.ponto);
      if (raio.intersectPlane(plano, ponto)) {
        r.paraLocal(ponto);
        r.uniforms.uMouse.value.copy(ponto);
        forca = Math.abs(ponto.x) < 16 && Math.abs(ponto.y) < 16 ? 1 : 0;
      }
    }
    r.uniforms.uForca.value += (forca - r.uniforms.uForca.value) * (1 - Math.pow(0.002, dt));
  };

  // ── Retrato do Sobre sobre a foto ──
  // A cada quadro, com a câmera de agora (trilho + paralaxe do mouse), acha o ponto e o
  // tamanho no mundo que caem exatamente no retângulo da foto do HTML. Mapa e foto saem do
  // mesmo recorte quadrado, então ponto a ponto o retrato fica atrás da foto, do mesmo tamanho.
  const frente = new Vector3();
  const direcao = new Vector3();
  const lugarRetrato = new Vector3();
  let chaveAlvo = "";
  const alinharRetratoSobre = () => {
    const r = op.alvoRetrato?.();
    if (!r || r.largura < 10) return;
    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    const p = camera.position;
    const q = camera.quaternion;
    const chave = [r.x, r.y, r.largura, vw, vh, p.x * 100, p.y * 100, p.z * 100, q.x * 1e4, q.y * 1e4, q.z * 1e4, q.w * 1e4]
      .map(Math.round)
      .join(",");
    if (chave === chaveAlvo) return;
    chaveAlvo = chave;
    camera.getWorldDirection(frente);
    const profundidade = Math.max(new Vector3(...sobre.no).sub(p).dot(frente), 5);
    const cx = ((r.x + r.largura / 2) / vw) * 2 - 1;
    const cy = -(((r.y + r.altura / 2) / vh) * 2 - 1);
    direcao.set(cx, cy, 0.5).unproject(camera).sub(p).normalize();
    lugarRetrato.copy(p).addScaledVector(direcao, profundidade / direcao.dot(frente));
    const alturaMundo = (r.altura / vh) * 2 * profundidade * Math.tan(((FOV / 2) * Math.PI) / 180);
    retratoSobre.posicionar(lugarRetrato, q, alturaMundo / RETRATO);
  };

  // ── Laço ──
  let quadro = 0;
  let rodando = false;
  let anterior = performance.now();
  let primeiro = true;
  let falhou = false;
  const t0 = performance.now();
  const intervalos: number[] = [];
  let inicioVigia = 0;

  const falhar = (motivo: MotivoFalha) => {
    if (falhou) return;
    falhou = true;
    op.aoFalhar(motivo);
  };

  const desenhar = (agora: number) => {
    if (document.hidden || falhou) {
      rodando = false;
      return;
    }
    const intervalo = agora - anterior;
    const dt = Math.min(intervalo / 1000, 0.05);
    anterior = agora;
    const tempo = (agora - t0) / 1000;

    // Progresso: segue a rolagem com uma leve suavização.
    const t = op.medir();
    tSuave += (t - tSuave) * (1 - Math.pow(0.0005, dt));
    if (Math.abs(t - tSuave) > 3) tSuave = t;

    poseNoProgresso(lista, tSuave, pose);
    mouseSuave.lerp(mouse, 1 - Math.pow(0.02, dt));

    // Habilidades: a câmera puxa o olhar para a área escolhida.
    const pertoHab = 1 - suave(0.4, 1.0, Math.abs(tSuave - iHabilidades - 0.5));
    const c = centros[grupo]!;
    desvioDesejado.set(c[0] - habilidades.no[0], c[1] - habilidades.no[1], c[2] - habilidades.no[2]).multiplyScalar(0.35 * pertoHab);
    desvioAlvo.lerp(desvioDesejado, 1 - Math.pow(0.02, dt));
    pose.alvo.add(desvioAlvo);

    camera.position.copy(pose.posicao);
    camera.lookAt(pose.alvo);
    if (completo && temMouse) {
      // Paralaxe: a câmera acompanha o mouse um pouco.
      direita.setFromMatrixColumn(camera.matrix, 0);
      cima.setFromMatrixColumn(camera.matrix, 1);
      camera.position.addScaledVector(direita, mouseSuave.x * 1.4).addScaledVector(cima, mouseSuave.y * 0.8);
      camera.lookAt(pose.alvo);
    }
    camera.updateMatrixWorld();

    comuns.uTempo.value = tempo;
    comuns.uProgresso.value = tSuave;
    const sudoAlvo = agora < sudoAte ? 1 : 0;
    comuns.uSudo.value += (sudoAlvo - comuns.uSudo.value) * (1 - Math.pow(0.08, dt));
    uMarcos.uEtapa.value = etapaDoProgresso(tSuave - iProcesso);
    uNeuronios.uGrupo.value = grupo;
    uNeuronios.uFocoGrupo.value = pertoHab;

    // Retrato da abertura: monta ao chegar e se desfaz na rede ao rolar.
    const ri = retratoInicio.uniforms;
    ri.uTempo.value = tempo;
    ri.uMontagem.value = Math.min(tempo / 2.4, 1);
    ri.uDesfazer.value = suave(0.62, 1.45, tSuave);
    retratoInicio.pontos.visible = tSuave < iCase + 2;
    mouseNoRetrato(retratoInicio, dt);
    // Enquanto o retrato está montado, apaga o que fica atrás dele na tela.
    silencio.uSilCentro.value.copy(retratoInicio.plano.ponto);
    const distRetrato = camera.position.distanceTo(retratoInicio.plano.ponto);
    silencio.uSilRaio.value = Math.atan((RETRATO * 0.5) / Math.max(distRetrato, 1));
    silencio.uSilForca.value = retratoInicio.pontos.visible ? ri.uMontagem.value * (1 - ri.uDesfazer.value) : 0;

    // Retrato do Sobre: a rede se recompõe nele e some quando a foto começa a se formar em pixels.
    if (retratoSobre.pontos.visible) alinharRetratoSobre();
    const rs = retratoSobre.uniforms;
    rs.uTempo.value = tempo;
    rs.uDesfazer.value = 1 - suave(iSobre - 0.6, iSobre + 0.2, tSuave);
    // Em qualquer tela as partículas dão lugar à foto: no celular, o retrato atrás do texto atrapalharia a leitura.
    // Antes disso elas são estrelas da rede: acendem aos poucos, junto com as etapas do processo.
    // (Ligadas de uma vez, o brilho da tela dobrava de repente no meio da etapa 3.)
    const acesas = etapaDoProgresso(tSuave - iProcesso) / ETAPAS;
    rs.uOpacidade.value = acesas * (1 - suave(iSobre + 0.28, iSobre + 0.36, tSuave));
    retratoSobre.pontos.visible = acesas > 0 && tSuave < iSobre + 2.5;
    mouseNoRetrato(retratoSobre, dt);

    telas.atualizar(tSuave, camera, completo ? mouseSuave : PARADO, dt);

    if (composer) composer.render(dt);
    else renderer.render(cena, camera);
    renderer.autoClear = false;
    // O quadro de tela cheia do pós-processamento grava profundidade: limpa antes das telas.
    renderer.clearDepth();
    renderer.render(cenaTelas, camera);
    renderer.autoClear = true;

    if (primeiro) {
      primeiro = false;
      inicioVigia = agora;
      op.aoPrimeiroQuadro();
    } else if (agora - inicioVigia < 3000) {
      intervalos.push(intervalo);
    } else if (intervalos.length > 0) {
      // Vigia de quadros: aparelho lento demais desliga a jornada.
      const md = mediana(intervalos);
      intervalos.length = 0;
      if (md > LIMITE_QUADRO_MS) {
        falhar("lento");
        return;
      }
    }

    quadro = requestAnimationFrame(desenhar);
  };

  function iniciar() {
    if (rodando || falhou) return;
    rodando = true;
    anterior = performance.now();
    // Voltar de uma aba oculta não conta para a vigia.
    if (!primeiro && intervalos.length > 0) {
      intervalos.length = 0;
      inicioVigia = performance.now();
    }
    quadro = requestAnimationFrame(desenhar);
  }
  const aoMudarAba = () => {
    if (!document.hidden) iniciar();
  };
  document.addEventListener("visibilitychange", aoMudarAba);

  const aoPerderContexto = (e: Event) => {
    e.preventDefault();
    falhar("contexto");
  };
  canvas.addEventListener("webglcontextlost", aoPerderContexto);

  iniciar();

  const ndc = new Vector2();
  return {
    sudo: () => {
      comuns.uCentroSudo.value.copy(pose.alvo).sub(desvioAlvo);
      sudoAte = performance.now() + 7000;
    },
    focarAglomerado: (indice: number) => {
      grupo = Math.min(Math.max(indice, 0), centros.length - 1);
    },
    telaEm: (x: number, y: number) => {
      ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
      return telas.tocada(ndc, camera);
    },
    destruir: () => {
      falhou = true;
      cancelAnimationFrame(quadro);
      ro.disconnect();
      window.removeEventListener("pointermove", aoMover);
      document.removeEventListener("visibilitychange", aoMudarAba);
      canvas.removeEventListener("webglcontextlost", aoPerderContexto);
      for (const obj of [neuronios, sinapses, pontosMarcos, linhasMarcos]) {
        obj.geometry.dispose();
        (obj.material as ShaderMaterial).dispose();
      }
      telas.destruir();
      retratoInicio.destruir();
      retratoSobre.destruir();
      composer?.dispose();
      renderer.dispose();
    },
  };
}
