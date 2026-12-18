import { desenvolvedor, perfil } from "@/conteudo/perfil";

export function Rodape() {
  return (
    <footer className="relative mx-auto max-w-6xl px-5 pt-10 pb-12">
      <div className="flex flex-col gap-4 border-t border-linha pt-8 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-titulo text-lg font-extrabold">
            {perfil.nome}
            <span className="text-lav-500">.</span>
          </p>
          <p className="mt-1 text-sm text-texto-3">
            © {new Date().getFullYear()}. Construído com Next.js, Three.js e agentes de IA.
          </p>
        </div>
        <p className="text-sm text-texto-3">
          Desenvolvido por {desenvolvedor.nome} · <span className="whitespace-nowrap">CNPJ {desenvolvedor.cnpj}</span>
        </p>
      </div>
    </footer>
  );
}
