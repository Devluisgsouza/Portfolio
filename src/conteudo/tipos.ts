export type Imagem = {
  /** Caminho sem a largura e a extensão: "/imagens/projetos/vitto/inicio" */
  base: string;
  /** Larguras geradas em WebP (ex.: [720, 1440, 2160] → inicio-720.webp, inicio-1440.webp…). */
  larguras: number[];
  alt: string;
  largura: number;
  altura: number;
};

export type Projeto = {
  slug: string;
  nome: string;
  tipo: string;
  url: string;
  /** Uma frase para o card. */
  resumo: string;
  oQueE: string;
  paraQuem: string;
  problema: string;
  funcionalidades: string[];
  tecnologias: string[];
  papelIA: string;
  capa: Imagem;
  celular?: Imagem;
  /** Aviso honesto quando algo não pôde ser visto (ex.: exige login). */
  observacao?: string;
};

export type PassoCase = {
  id: string;
  titulo: string;
  texto: string;
  imagem: Imagem;
};

export type CategoriaHabilidade = {
  id: string;
  nome: string;
  descricao: string;
  itens: Habilidade[];
};

export type Habilidade = {
  nome: string;
  usadoEm: string;
  /** Arquivo em public/imagens/icones/<icone>.svg. Sem ícone, a tela mostra o nome escrito. */
  icone?: string;
};

export type EtapaProcesso = {
  titulo: string;
  texto: string;
  /** Linhas curtas mostradas no mini terminal da etapa. */
  terminal: string[];
};
