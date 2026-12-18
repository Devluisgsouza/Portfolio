/**
 * Retrato em partículas, feito da mesma matéria da rede.
 * Lê /imagens/retrato/mapa.png (R = brilho, A = presença): um ponto por pixel (ou a cada 2 no nível leve).
 * `uDesfazer` leva cada ponto até um neurônio da rede: na abertura o retrato vira a rede,
 * no Sobre a rede volta a ser o retrato.
 */
import { BufferAttribute, BufferGeometry, Color, Matrix4, Object3D, Points, Quaternion, ShaderMaterial, Vector3 } from "three";
import { RETRATO, type Vetor } from "./estacoes";
import { retratoFragmento, retratoVertice } from "./sombreadores";

const LADO = 180;

export async function lerMapa(url: string) {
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

export type OpcoesRetrato = {
  mapa: Uint8ClampedArray;
  passo: number;
  ancora: Vetor;
  olhar: Vetor;
  /** Posições (mundo) de neurônios para onde os pontos vão ao se desfazer. */
  destinos: Float32Array;
  sortear: () => number;
  cores: { escura: Color; media: Color; clara: Color };
  tamanho: number;
};

export function criarRetrato(o: OpcoesRetrato) {
  const escala = RETRATO / LADO;
  const objeto = new Object3D();
  objeto.position.set(...o.ancora);
  objeto.lookAt(new Vector3(...o.ancora).add(new Vector3(...o.olhar)));
  objeto.updateMatrixWorld();
  const paraLocal = new Matrix4().copy(objeto.matrixWorld).invert();

  const alvo: number[] = [];
  const brilho: number[] = [];
  for (let y = 0; y < LADO; y += o.passo) {
    for (let x = 0; x < LADO; x += o.passo) {
      const i = (y * LADO + x) * 4;
      if (o.mapa[i + 3]! < 140) continue;
      const v = o.mapa[i]! / 255;
      alvo.push((x - LADO / 2) * escala, (LADO / 2 - y) * escala, (v - 0.5) * 1.2);
      brilho.push(v);
    }
  }
  const total = brilho.length;
  const inicio = new Float32Array(total * 3);
  const rede = new Float32Array(total * 3);
  // Destino de cada ponto no mundo: guardado para refazer `aRede` se o retrato mudar de lugar.
  const mundo = new Float32Array(total * 3);
  const sorte = new Float32Array(total);
  const nDestinos = o.destinos.length / 3;
  const v = new Vector3();
  for (let i = 0; i < total; i++) {
    // Começam espalhados num disco largo e fundo, e se montam ao chegar.
    const a = o.sortear() * Math.PI * 2;
    const r = 8 + o.sortear() * 26;
    inicio.set([Math.cos(a) * r, Math.sin(a) * r * 0.7, (o.sortear() - 0.5) * 50], i * 3);
    if (nDestinos > 0) {
      const d = Math.floor(o.sortear() * nDestinos);
      v.set(o.destinos[d * 3]!, o.destinos[d * 3 + 1]!, o.destinos[d * 3 + 2]!);
    } else {
      v.set((o.sortear() - 0.5) * 80, (o.sortear() - 0.5) * 60, -o.sortear() * 120).applyMatrix4(objeto.matrixWorld);
    }
    mundo.set([v.x, v.y, v.z], i * 3);
    v.applyMatrix4(paraLocal);
    rede.set([v.x, v.y, v.z], i * 3);
    sorte[i] = o.sortear();
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new BufferAttribute(new Float32Array(alvo), 3));
  geo.setAttribute("aInicio", new BufferAttribute(inicio, 3));
  geo.setAttribute("aRede", new BufferAttribute(rede, 3));
  geo.setAttribute("aBrilho", new BufferAttribute(new Float32Array(brilho), 1));
  geo.setAttribute("aSorte", new BufferAttribute(sorte, 1));

  const tamanhoBase = o.tamanho * escala * o.passo;
  const uniforms = {
    uTempo: { value: 0 },
    uMontagem: { value: 0 },
    uDesfazer: { value: 0 },
    uMouse: { value: new Vector3(999, 999, 0) },
    uForca: { value: 0 },
    uEscala: { value: 1 },
    uTeto: { value: 1 },
    uTamanho: { value: tamanhoBase },
    uOpacidade: { value: 1 },
    uEscura: { value: o.cores.escura },
    uMedia: { value: o.cores.media },
    uClara: { value: o.cores.clara },
  };
  const material = new ShaderMaterial({
    vertexShader: retratoVertice,
    fragmentShader: retratoFragmento,
    uniforms,
    transparent: true,
    depthWrite: false,
  });
  const pontos = new Points(geo, material);
  pontos.frustumCulled = false;
  pontos.position.copy(objeto.position);
  pontos.quaternion.copy(objeto.quaternion);

  const plano = { ponto: objeto.position.clone(), normal: new Vector3(0, 0, 1).applyQuaternion(objeto.quaternion) };
  const atributoRede = geo.getAttribute("aRede") as BufferAttribute;

  return {
    pontos,
    uniforms,
    /** Converte um ponto do mundo para as coordenadas do retrato (para o efeito do mouse). */
    paraLocal: (p: Vector3) => p.applyMatrix4(paraLocal),
    /** Plano do retrato no mundo: ponto e normal, para o raio do mouse. */
    plano,
    /**
     * Muda o retrato de lugar (ex.: para cair exatamente sobre a foto do HTML).
     * Os destinos na rede continuam os mesmos neurônios do mundo.
     */
    posicionar(posicao: Vector3, rotacao: Quaternion, tamanho: number) {
      objeto.position.copy(posicao);
      objeto.quaternion.copy(rotacao);
      objeto.scale.setScalar(tamanho);
      objeto.updateMatrixWorld();
      paraLocal.copy(objeto.matrixWorld).invert();
      for (let i = 0; i < total; i++) {
        v.set(mundo[i * 3]!, mundo[i * 3 + 1]!, mundo[i * 3 + 2]!).applyMatrix4(paraLocal);
        rede.set([v.x, v.y, v.z], i * 3);
      }
      atributoRede.needsUpdate = true;
      pontos.position.copy(posicao);
      pontos.quaternion.copy(rotacao);
      pontos.scale.setScalar(tamanho);
      uniforms.uTamanho.value = tamanhoBase * tamanho;
      plano.ponto.copy(posicao);
      plano.normal.set(0, 0, 1).applyQuaternion(rotacao);
    },
    destruir() {
      geo.dispose();
      material.dispose();
    },
  };
}
