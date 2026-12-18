import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { categorias } from "./habilidades";
import { luguys, passosLuguys, projetos, urlDemonstracoes, vitto } from "./projetos";
import type { Imagem } from "./tipos";
import { contatos } from "./contato";
import { etapas } from "./processo";
import { desenvolvedor, perfil, site } from "./perfil";

const publico = path.resolve(__dirname, "../../public");
const arquivos = (img: Imagem) => img.larguras.map((w) => path.join(publico, `${img.base}-${w}.webp`));

describe("projetos", () => {
  const todos = [luguys, ...projetos];

  it("tem a Luguys como principal e o Vitto em seguida", () => {
    expect(todos.map((p) => p.slug)).toEqual(["luguys", "vitto"]);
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

  it("passos do case da Luguys têm imagens existentes e ids únicos", () => {
    expect(new Set(passosLuguys.map((p) => p.id)).size).toBe(passosLuguys.length);
    for (const passo of passosLuguys) for (const f of arquivos(passo.imagem)) expect(existsSync(f), f).toBe(true);
  });
});

describe("demonstrações e crédito", () => {
  it("o último passo da Luguys avisa onde estão os projetos de demonstração", () => {
    expect(passosLuguys.at(-1)!.id).toBe("demonstracoes");
    expect(passosLuguys.at(-1)!.texto).toMatch(/site da Luguys/);
    expect(urlDemonstracoes.startsWith(luguys.url)).toBe(true);
  });

  it("o rodapé credita a Luguys com um CNPJ válido", () => {
    const n = desenvolvedor.cnpj.replace(/\D/g, "").split("").map(Number);
    const digito = (qtd: number) => {
      const soma = n.slice(0, qtd).reduce((s, d, i) => s + d * (((qtd - 1 - i) % 8) + 2), 0);
      return soma % 11 < 2 ? 0 : 11 - (soma % 11);
    };
    expect(desenvolvedor.nome).toBe("Luguys");
    expect(n).toHaveLength(14);
    expect([digito(12), digito(13)]).toEqual(n.slice(12));
  });
});

describe("textos", () => {
  it("nenhum texto visível usa travessão", () => {
    const tudo = JSON.stringify({ luguys, vitto, desenvolvedor, passosLuguys, categorias, etapas, contatos, perfil, site });
    expect(tudo).not.toMatch(/[—–]/);
  });

  it("frase do hero tem no máximo 20 palavras", () => {
    expect(perfil.frase.split(/\s+/).length).toBeLessThanOrEqual(20);
  });
});

describe("habilidades", () => {
  it("todo ícone citado existe, e nenhum sobra na pasta", () => {
    const usados = categorias.flatMap((c) => c.itens.flatMap((i) => (i.icone ? [`${i.icone}.svg`] : [])));
    expect([...usados].sort()).toEqual(readdirSync(path.join(publico, "imagens/icones")).sort());
  });

  it("em cada área, as que têm ícone vêm antes das escritas", () => {
    for (const c of categorias) {
      const semIcone = c.itens.map((i) => !i.icone);
      expect(semIcone).toEqual([...semIcone].sort((a, b) => Number(a) - Number(b)));
    }
  });

  it("não cita projeto que saiu do portfólio", () => {
    const usos = categorias.flatMap((c) => c.itens.map((i) => i.usadoEm)).join(" ");
    expect(usos).not.toMatch(/Camila|Weather|FURIA|Costs/);
  });

  it("a especialidade em IA vem primeiro e nenhum nome se repete", () => {
    expect(categorias[0]!.id).toBe("ia");
    const nomes = categorias.flatMap((c) => c.itens.map((i) => i.nome));
    expect(new Set(nomes).size).toBe(nomes.length);
  });
});
