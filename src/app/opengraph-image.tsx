import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { perfil } from "@/conteudo/perfil";

// Gerada uma vez no build (site estático).
export const dynamic = "force-static";
export const alt = `${perfil.nome}, ${perfil.especialidade}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ImagemCompartilhamento() {
  const raiz = process.cwd();
  const [syne800, syne700, retrato] = await Promise.all([
    readFile(path.join(raiz, "node_modules/@fontsource/syne/files/syne-latin-800-normal.woff")),
    readFile(path.join(raiz, "node_modules/@fontsource/syne/files/syne-latin-700-normal.woff")),
    readFile(path.join(raiz, "public/imagens/retrato/pontos-og.png")),
  ]);
  const retratoUrl = `data:image/png;base64,${retrato.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#0b0718",
          backgroundImage: "radial-gradient(circle at 78% 40%, rgba(108,68,217,0.55), transparent 55%)",
          fontFamily: "Syne",
          color: "#f5f2ff",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 72px", width: 640 }}>
          <div style={{ fontSize: 24, color: "#bca6ff", fontWeight: 700 }}>Portfólio</div>
          <div style={{ fontSize: 70, fontWeight: 800, lineHeight: 1, letterSpacing: -2, marginTop: 18 }}>{perfil.nome}</div>
          <div style={{ fontSize: 34, fontWeight: 700, color: "#ddd0ff", marginTop: 26 }}>{perfil.especialidade}</div>
          <div style={{ fontSize: 24, fontWeight: 700, color: "#958bb2", marginTop: 18 }}>Produtos reais, construídos com IA.</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse usa <img> */}
        <img src={retratoUrl} width={560} height={560} alt="" style={{ marginTop: 35 }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Syne", data: syne800, weight: 800, style: "normal" },
        { name: "Syne", data: syne700, weight: 700, style: "normal" },
      ],
    },
  );
}
