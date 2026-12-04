import { describe, expect, it } from "vitest";
import { interpretar, normalizar } from "./interpretar";

describe("normalizar", () => {
  it("tira acento, pontuação e caixa", () => {
    expect(normalizar("  Quais Tecnologias você USA?! ")).toBe("quais tecnologias voce usa");
  });
});

describe("interpretar", () => {
  it.each([
    ["me mostra o Vitto", "vitto"],
    ["quero falar com você", "contato"],
    ["qual seu whatsapp?", "contato"],
    ["quais tecnologias você usa?", "habilidades"],
    ["como você usa IA?", "processo"],
    ["vibe coding", "processo"],
    ["ver os projetos", "projetos"],
    ["quem é você", "sobre"],
    ["voltar ao início", "inicio"],
  ])("'%s' rola até #%s", (entrada, alvo) => {
    expect(interpretar(entrada).acao).toEqual({ tipo: "rolar", alvo });
  });

  it.each([
    ["abre o chat furia", "chat-furia"],
    ["costs", "costs"],
    ["me fala da Camila Lichand", "camila-lichand"],
    ["coloproctologia", "coloproctologia"],
    ["weather", "weather-city"],
  ])("'%s' abre o projeto %s", (entrada, slug) => {
    expect(interpretar(entrada).acao).toEqual({ tipo: "abrir-projeto", slug });
  });

  it("'copiar email' copia o e-mail", () => {
    expect(interpretar("copiar email").acao).toEqual({ tipo: "copiar-email" });
  });

  it("sudo dispara o easter egg", () => {
    expect(interpretar("sudo").acao).toEqual({ tipo: "sudo" });
    expect(interpretar("sudo rm -rf").acao).toEqual({ tipo: "sudo" });
  });

  it("ajuda lista os comandos sem ação", () => {
    const r = interpretar("ajuda");
    expect(r.acao).toEqual({ tipo: "nenhuma" });
    expect(r.texto).toMatch(/projetos/);
  });

  it("pedido desconhecido ou vazio não faz nada e explica", () => {
    expect(interpretar("pizza de calabresa").acao).toEqual({ tipo: "nenhuma" });
    expect(interpretar("   ").acao).toEqual({ tipo: "nenhuma" });
  });

  it("nenhuma resposta usa travessão", () => {
    for (const e of ["vitto", "contato", "processo", "habilidades", "projetos", "sobre", "inicio", "ajuda", "sudo", "costs", "xyz"]) {
      expect(interpretar(e).texto).not.toMatch(/[—–]/);
    }
  });
});
