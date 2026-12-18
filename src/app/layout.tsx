import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono, Syne } from "next/font/google";
import type { ReactNode } from "react";
import { categorias } from "@/conteudo/habilidades";
import { contatos } from "@/conteudo/contato";
import { perfil, site } from "@/conteudo/perfil";
import "./globals.css";

const syne = Syne({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--fonte-syne", display: "swap" });
const geist = Geist({ subsets: ["latin"], variable: "--fonte-geist", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--fonte-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.titulo,
  description: site.descricao,
  authors: [{ name: perfil.nome, url: site.url }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    locale: "pt_BR",
    url: "/",
    siteName: perfil.nome,
    title: site.titulo,
    description: site.descricao,
  },
  twitter: { card: "summary_large_image", title: site.titulo, description: site.descricao },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0b0718",
  colorScheme: "dark",
};

const pessoa = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: perfil.nome,
  url: site.url,
  image: `${site.url}/opengraph-image`,
  jobTitle: perfil.especialidade,
  description: site.descricao,
  address: { "@type": "PostalAddress", addressLocality: perfil.cidade, addressRegion: perfil.estado, addressCountry: "BR" },
  alumniOf: { "@type": "EducationalOccupationalCredential", name: perfil.formacao },
  sameAs: contatos.filter((c) => c.id === "github" || c.id === "linkedin").map((c) => c.href),
  knowsAbout: categorias.flatMap((c) => c.itens.map((i) => i.nome)),
};

// Roda antes da pintura: pula o preloader se ele já apareceu nesta sessão e já marca
// a página para a jornada 3D quando ela é esperada, para o layout não pular depois.
const scriptInicial = `try{var h=document.documentElement;if(sessionStorage.getItem("preloader"))h.classList.add("sem-preloader");else sessionStorage.setItem("preloader","1");var c=navigator.connection;if(!matchMedia("(prefers-reduced-motion: reduce)").matches&&!(c&&c.saveData))h.classList.add("jornada")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${syne.variable} ${geist.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptInicial }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pessoa) }} />
      </head>
      <body>
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:rounded-full focus:bg-lav-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-fundo"
          style={{ zIndex: 100 }}
        >
          Pular para o conteúdo
        </a>
        <div className="preloader" aria-hidden>
          <div className="font-mono text-sm leading-7 text-lav-200">
            <p className="linha">&gt; iniciando luis.souza</p>
            <p className="linha">&gt; carregando luguys e vitto</p>
            <p className="linha">&gt; conectando agentes de IA</p>
            <p className="linha text-lav-300">ok: pronto</p>
          </div>
        </div>
        {children}
        <div className="grao" aria-hidden />
      </body>
    </html>
  );
}
