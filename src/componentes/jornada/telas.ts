/**
 * Telas 3D dos projetos: um plano por projeto com o print como textura.
 * A Luguys tem uma tela só, que troca de print a cada passo do case; num print de celular
 * a moldura encolhe para o formato do celular.
 * Texturas carregam quando a câmera está a até duas estações de distância.
 */
import {
  Color,
  Mesh,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  SRGBColorSpace,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  Vector3,
  type Camera,
  type Texture,
} from "three";
import { TELA, type Vetor } from "./estacoes";
import { telaFragmento, telaVertice } from "./sombreadores";

export type FonteTela = {
  slug: string;
  no: Vetor;
  /** Índices das estações onde a tela aparece (vários no case). */
  estacoes: number[];
  imagens: { url: string; aspecto: number }[];
};

type Tela = {
  fonte: FonteTela;
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  texturas: (Texture | null)[];
  pedidas: boolean;
  mostrando: number;
  destino: number;
  mistura: number;
  opacidade: number;
};

/** Inclinação máxima pelo mouse, em radianos. */
export const INCLINACAO = { y: 0.16, x: 0.1 } as const;

/**
 * Opacidade da tela pela distância (em trechos) até a parada dela. Some enquanto a câmera ainda está
 * quase parada: em pleno voo, o print sairia pela lateral da janela.
 */
export const opacidadeDaTela = (distancia: number) => 1 - suave(0.2, 0.34, distancia);

const ASP_TELA = TELA.largura / TELA.altura;
/** Formato da moldura para um print: print de celular ganha moldura de celular. */
const aspMoldura = (asp: number) => (asp < 1 ? asp : ASP_TELA);

const EIXO_Y = new Vector3(0, 1, 0);
const EIXO_X = new Vector3(1, 0, 0);

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

export function criarTelas(fontes: FonteTela[], cores: { fundo: Color; borda: Color }, anisotropia: number) {
  const carregador = new TextureLoader();
  const geometria = new PlaneGeometry(TELA.largura, TELA.altura);
  const raio = new Raycaster();
  const alvoQ = new Quaternion();
  const inclinacao = new Quaternion();
  const auxiliar = new Mesh();

  const telas: Tela[] = fontes.map((fonte) => {
    const material = new ShaderMaterial({
      vertexShader: telaVertice,
      fragmentShader: telaFragmento,
      transparent: true,
      depthWrite: true,
      uniforms: {
        uTexA: { value: null },
        uTexB: { value: null },
        uAspA: { value: 1.6 },
        uAspB: { value: 1.6 },
        uTemA: { value: 0 },
        uTemB: { value: 0 },
        uMistura: { value: 0 },
        uOpacidade: { value: 0 },
        uAspTela: { value: ASP_TELA },
        uFundo: { value: cores.fundo },
        uBorda: { value: cores.borda },
      },
    });
    const mesh = new Mesh(geometria, material);
    mesh.position.set(...fonte.no);
    mesh.visible = false;
    mesh.userData.slug = fonte.slug;
    return { fonte, mesh, texturas: fonte.imagens.map(() => null), pedidas: false, mostrando: 0, destino: 0, mistura: 0, opacidade: 0 };
  });

  const carregar = (tela: Tela) => {
    if (tela.pedidas) return;
    tela.pedidas = true;
    tela.fonte.imagens.forEach((img, k) => {
      carregador.load(img.url, (tex) => {
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = anisotropia;
        tela.texturas[k] = tex;
      });
    });
  };

  const usar = (tela: Tela, canal: "A" | "B", k: number) => {
    const u = tela.mesh.material.uniforms;
    const tex = tela.texturas[k] ?? null;
    u[`uTex${canal}`]!.value = tex;
    u[`uTem${canal}`]!.value = tex ? 1 : 0;
    u[`uAsp${canal}`]!.value = tela.fonte.imagens[k]!.aspecto;
  };

  return {
    meshes: telas.map((t) => t.mesh),

    /** A cada quadro: visibilidade, troca de print, orientação para a câmera e inclinação pelo mouse. */
    atualizar(t: number, camera: Camera, mouse: Vector2, dt: number) {
      for (const tela of telas) {
        const primeira = tela.fonte.estacoes[0]! + 0.5;
        const ultima = tela.fonte.estacoes.at(-1)! + 0.5;
        const distancia = t < primeira ? primeira - t : t > ultima ? t - ultima : 0;
        if (distancia < 2.2) carregar(tela);
        // Só aparece no fim do trecho anterior: a 1ª tela do case não pode surgir ainda na abertura.
        tela.opacidade = opacidadeDaTela(distancia);
        tela.mesh.visible = tela.opacidade > 0.01;
        if (!tela.mesh.visible) continue;

        // Passo atual (case) e troca suave entre prints.
        const n = tela.fonte.imagens.length;
        const desejado = Math.min(Math.max(Math.round(t - primeira), 0), n - 1);
        if (desejado !== tela.destino && tela.mistura === 0) tela.destino = desejado;
        if (tela.destino !== tela.mostrando) {
          tela.mistura = Math.min(tela.mistura + dt / 0.5, 1);
          if (tela.mistura >= 1) {
            tela.mostrando = tela.destino;
            tela.mistura = 0;
          }
        }
        usar(tela, "A", tela.mostrando);
        usar(tela, "B", tela.destino);
        const u = tela.mesh.material.uniforms;
        u.uMistura!.value = tela.mistura;
        // A moldura muda de formato junto com a troca de print (largo ↔ celular), mantendo a altura.
        const e = tela.mistura * tela.mistura * (3 - 2 * tela.mistura);
        const asp =
          aspMoldura(tela.fonte.imagens[tela.mostrando]!.aspecto) * (1 - e) + aspMoldura(tela.fonte.imagens[tela.destino]!.aspecto) * e;
        u.uAspTela!.value = asp;
        tela.mesh.scale.x = asp / ASP_TELA;
        u.uOpacidade!.value = tela.opacidade;

        // Vira para a câmera, com a inclinação do mouse por cima.
        auxiliar.position.copy(tela.mesh.position);
        auxiliar.lookAt(camera.position);
        alvoQ.copy(auxiliar.quaternion);
        inclinacao.setFromAxisAngle(EIXO_Y, mouse.x * INCLINACAO.y);
        alvoQ.multiply(inclinacao);
        inclinacao.setFromAxisAngle(EIXO_X, -mouse.y * INCLINACAO.x);
        alvoQ.multiply(inclinacao);
        tela.mesh.quaternion.slerp(alvoQ, 1 - Math.pow(0.004, dt));
      }
    },

    /** Qual tela está sob o ponteiro (coordenadas normalizadas -1..1), se alguma. */
    tocada(ndc: Vector2, camera: Camera): string | null {
      raio.setFromCamera(ndc, camera);
      const visiveis = telas.filter((t) => t.opacidade > 0.6).map((t) => t.mesh);
      const acerto = raio.intersectObjects(visiveis, false)[0];
      return (acerto?.object.userData.slug as string | undefined) ?? null;
    },

    destruir() {
      geometria.dispose();
      for (const t of telas) {
        t.mesh.material.dispose();
        t.texturas.forEach((x) => x?.dispose());
      }
    },
  };
}
