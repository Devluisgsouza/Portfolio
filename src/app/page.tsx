import { LentesVidro } from "@/componentes/efeitos/LentesVidro";
import { RolagemSuave } from "@/componentes/efeitos/RolagemSuave";
import { Jornada } from "@/componentes/jornada/Jornada";
import { MapaJornada } from "@/componentes/jornada/MapaJornada";
import { ModoPrompt } from "@/componentes/prompt/ModoPrompt";
import { CaseLuguys } from "@/componentes/secoes/CaseLuguys";
import { Contato } from "@/componentes/secoes/Contato";
import { Habilidades } from "@/componentes/secoes/Habilidades";
import { Hero } from "@/componentes/secoes/Hero";
import { Navegacao } from "@/componentes/secoes/Navegacao";
import { Processo } from "@/componentes/secoes/Processo";
import { Projetos } from "@/componentes/secoes/Projetos";
import { Rodape } from "@/componentes/secoes/Rodape";
import { Sobre } from "@/componentes/secoes/Sobre";

export default function Pagina() {
  return (
    <>
      <Jornada />
      <RolagemSuave />
      <LentesVidro />
      <Navegacao />
      <MapaJornada />
      <main id="conteudo" className="relative" style={{ zIndex: "var(--z-conteudo)" }}>
        <Hero />
        <CaseLuguys />
        <Projetos />
        <Processo />
        <Habilidades />
        <Sobre />
        <Contato />
      </main>
      <div className="relative" style={{ zIndex: "var(--z-conteudo)" }}>
        <Rodape />
      </div>
      <ModoPrompt />
    </>
  );
}
