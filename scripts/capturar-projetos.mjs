// Captura prints dos projetos com o Chrome instalado, num perfil temporário
// (sem login, sem cookies): só o que qualquer visitante vê.
// Uso: pnpm assets:projetos [slug]   (CHROME_PATH para outro caminho do Chrome)
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import puppeteer from "puppeteer-core";
import sharp from "sharp";

const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SAIDA = path.resolve("public/imagens/projetos");
const DESKTOP = { width: 1440, height: 900, deviceScaleFactor: 2 };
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

/** Rola em passos (para disparar o que carrega tarde) até a seção com o id dado. */
async function rolarAteId(page, id) {
  await page.evaluate(async (alvo) => {
    document.documentElement.style.scrollBehavior = "auto";
    const topo = () => document.getElementById(alvo).getBoundingClientRect().top;
    while (topo() > 4) {
      window.scrollBy({ top: Math.min(topo(), window.innerHeight * 0.6), behavior: "instant" });
      await new Promise((r) => setTimeout(r, 200));
    }
  }, id);
  await espera(2500);
}

/** Cada item: slug, nome do arquivo, url, viewport e preparo opcional. */
const LUGUYS = "https://luguys.com.br/";
const capturas = [
  { slug: "luguys", nome: "inicio", url: LUGUYS, vp: DESKTOP, extra: 4000 },
  { slug: "luguys", nome: "inicio-celular", url: LUGUYS, vp: CELULAR, extra: 4000 },
  { slug: "luguys", nome: "portfolio", url: LUGUYS, vp: DESKTOP, extra: 3000, preparo: (p) => rolarAteId(p, "portfolio") },
  { slug: "luguys", nome: "simulador", url: LUGUYS, vp: DESKTOP, extra: 3000, preparo: (p) => rolarAteId(p, "simulador") },
  { slug: "vitto", nome: "inicio", url: "https://vitto.ia.br/", vp: DESKTOP },
  { slug: "vitto", nome: "inicio-celular", url: "https://vitto.ia.br/", vp: CELULAR },
];

async function salvarWebp(png, slug, nome, celular) {
  const pasta = path.join(SAIDA, slug);
  await mkdir(pasta, { recursive: true });
  const larguras = celular ? [780, 390] : [2160, 1440, 720];
  for (const w of larguras) {
    await sharp(png).resize({ width: w }).webp({ quality: 86, effort: 6 }).toFile(path.join(pasta, `${nome}-${w}.webp`));
  }
}

const perfil = await mkdtemp(path.join(tmpdir(), "captura-"));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: perfil, args: ["--hide-scrollbars"] });
try {
  const filtro = process.argv[2];
  for (const c of capturas.filter((x) => !filtro || x.slug === filtro)) {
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
