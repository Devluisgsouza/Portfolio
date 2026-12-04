// Captura prints dos projetos com o Chrome instalado, num perfil temporário
// (sem login, sem cookies): só o que qualquer visitante vê.
// Uso: pnpm assets:projetos   (CHROME_PATH para outro caminho do Chrome)
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SAIDA = path.resolve("public/imagens/projetos");
const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 1 };
const CELULAR = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function recusarCookies(page) {
  // Escolha mais privada: recusa o que for opcional, se houver aviso.
  await page.evaluate(() => {
    const alvo = [...document.querySelectorAll("button, a")].find((b) =>
      /recusar|rejeitar|apenas (os )?necess|só (os )?essenciais|somente necess/i.test(b.textContent ?? ""),
    );
    alvo?.click();
  });
  await espera(400);
}

async function clicarTexto(page, regex) {
  await page.evaluate((fonte) => {
    const re = new RegExp(fonte, "i");
    const alvo = [...document.querySelectorAll("button, a")].find((b) => re.test(b.textContent ?? ""));
    alvo?.click();
  }, regex.source);
}

async function rolarAte(page, regex, deslocamento = 150) {
  await page.evaluate(
    (fonte, desl) => {
      const re = new RegExp(fonte, "i");
      const alvo = [...document.querySelectorAll("h1, h2, h3")].find((h) => re.test(h.textContent ?? ""));
      if (alvo) window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY - desl, behavior: "instant" });
    },
    regex.source,
    deslocamento,
  );
  await espera(1200);
}

/** Cada item: slug, nome do arquivo, url, viewport e preparo opcional. */
const capturas = [
  { slug: "vitto", nome: "inicio", url: "https://vitto.ia.br/", vp: DESKTOP },
  { slug: "vitto", nome: "inicio-celular", url: "https://vitto.ia.br/", vp: CELULAR },
  { slug: "vitto", nome: "whatsapp", url: "https://vitto.ia.br/funcionalidades", vp: DESKTOP, preparo: (p) => rolarAte(p, /atende pelo WhatsApp/) },
  { slug: "vitto", nome: "prontuario", url: "https://vitto.ia.br/funcionalidades", vp: DESKTOP, preparo: (p) => rolarAte(p, /evolução se escreve/) },
  { slug: "vitto", nome: "assistente", url: "https://vitto.ia.br/funcionalidades", vp: DESKTOP, preparo: (p) => rolarAte(p, /Pergunte ao Vi/) },
  { slug: "vitto", nome: "gestao", url: "https://vitto.ia.br/funcionalidades", vp: DESKTOP, preparo: (p) => rolarAte(p, /^Financeiro$/) },
  { slug: "coloproctologia", nome: "inicio", url: "https://coloproctologia.vercel.app/", vp: DESKTOP, extra: 3500 },
  { slug: "coloproctologia", nome: "jornada", url: "https://coloproctologia.vercel.app/", vp: DESKTOP, extra: 3500, preparo: (p) => rolarAte(p, /jornada do alimento/, 0) },
  { slug: "coloproctologia", nome: "inicio-celular", url: "https://coloproctologia.vercel.app/", vp: CELULAR, extra: 3500 },
  { slug: "camila-lichand", nome: "inicio", url: "https://camila-lichand.vercel.app/", vp: DESKTOP },
  { slug: "camila-lichand", nome: "inicio-celular", url: "https://camila-lichand.vercel.app/", vp: CELULAR },
  { slug: "weather-city", nome: "inicio", url: "https://weathercitypage.netlify.app/", vp: DESKTOP, preparo: async (p) => { await clicarTexto(p, /São Paulo/); await espera(2500); } },
  { slug: "weather-city", nome: "inicio-celular", url: "https://weathercitypage.netlify.app/", vp: CELULAR, preparo: async (p) => { await clicarTexto(p, /São Paulo/); await espera(2500); } },
  { slug: "chat-furia", nome: "inicio", url: "https://chat-furia.netlify.app/", vp: DESKTOP, preparo: async (p) => { await clicarTexto(p, /Line-up/); await espera(3000); } },
  { slug: "chat-furia", nome: "inicio-celular", url: "https://chat-furia.netlify.app/", vp: CELULAR, preparo: async (p) => { await clicarTexto(p, /Line-up/); await espera(3000); } },
  { slug: "costs", nome: "login", url: "https://costsprojects.netlify.app/", vp: DESKTOP },
];

async function salvarWebp(png, slug, nome, celular) {
  const pasta = path.join(SAIDA, slug);
  await mkdir(pasta, { recursive: true });
  const larguras = celular ? [390] : [1440, 720];
  for (const w of larguras) {
    await sharp(png).resize({ width: w }).webp({ quality: 78, effort: 6 }).toFile(path.join(pasta, `${nome}-${w}.webp`));
  }
}

const perfil = await mkdtemp(path.join(tmpdir(), "captura-"));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: perfil, args: ["--hide-scrollbars"] });
try {
  for (const c of capturas) {
    const page = await browser.newPage();
    await page.setViewport(c.vp);
    if (c.vp.isMobile) {
      await page.setUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      );
    }
    await page.goto(c.url, { waitUntil: "networkidle2", timeout: 60_000 });
    await espera(c.extra ?? 1800);
    await recusarCookies(page);
    if (c.preparo) await c.preparo(page);
    const png = await page.screenshot({ type: "png" });
    await salvarWebp(png, c.slug, c.nome, Boolean(c.vp.isMobile));
    console.log("ok", c.slug, c.nome, page.url());
    await page.close();
  }
} finally {
  await browser.close();
  await rm(perfil, { recursive: true, force: true });
}

// O Costs exige login: usa o print interno que já estava no repositório.
await salvarWebp(await sharp("scripts/fontes/costs-projeto.png").png().toBuffer(), "costs", "projeto", false);
console.log("ok costs projeto (print existente)");
