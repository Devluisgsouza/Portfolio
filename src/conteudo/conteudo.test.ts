import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { categorias } from "./habilidades";
import { passosVitto, projetos, vitto } from "./projetos";
import type { Imagem } from "./tipos";
import { contatos } from "./contato";
import { etapas } from "./processo";
import { perfil, site } from "./perfil";

const publico = path.resolve(__dirname, "../../public");
const arquivos = (img: Imagem) => img.larguras.map((w) => path.join(publico, `${img.base}-${w}.webp`));

describe("projetos", () => {
  const todos = [vitto, ...projetos];

  it("segue a ordem combinada", () => {
    expect(todos.map((p) => p.slug)).toEqual(["vitto", "coloproctologia", "camila-lichand", "weather-city", "chat-furia", "costs"]);
  });

  it("todo projeto tem link https, texto e imagens existentes com alt", () => {
    for (const p of todos) {
      expect(p.url).toMatch(/^https:\/\//);
      expect(p.funcionalidades.length).toBeGreaterThan(0);
      expect(p.tecnologias.length).toBeGreaterThan(0);
      for (const img of [p.capa, ...(p.celular ? [p.celular] : [])]) {
        expect(img.alt.length).toBeGreaterThan(10);
        for (const f of arquivos(img)) expect(existsSync(f), f).toBe(true);
      }
    }
  });

  it("passos do case do Vitto têm imagens existentes e ids únicos", () => {
    expect(new Set(passosVitto.map((p) => p.id)).size).toBe(passosVitto.length);
    for (const passo of passosVitto) for (const f of arquivos(passo.imagem)) expect(existsSync(f), f).toBe(true);
  });
});

describe("textos", () => {
  it("nenhum texto visível usa travessão", () => {
    const tudo = JSON.stringify({ vitto, projetos, passosVitto, categorias, etapas, contatos, perfil, site });
    expect(tudo).not.toMatch(/[—–]/);
  });

  it("frase do hero tem no máximo 20 palavras", () => {
    expect(perfil.frase.split(/\s+/).length).toBeLessThanOrEqual(20);
  });
});

describe("habilidades", () => {
  it("a especialidade em IA vem primeiro e nenhum nome se repete", () => {
    expect(categorias[0]!.id).toBe("ia");
    const nomes = categorias.flatMap((c) => c.itens.map((i) => i.nome));
    expect(new Set(nomes).size).toBe(nomes.length);
  });
});
