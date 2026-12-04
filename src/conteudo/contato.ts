export type Contato = {
  id: "email" | "whatsapp" | "github" | "linkedin";
  rotulo: string;
  valor: string;
  href: string;
};

export const contatos: Contato[] = [
  { id: "email", rotulo: "E-mail", valor: "devlgsouza@gmail.com", href: "mailto:devlgsouza@gmail.com" },
  { id: "whatsapp", rotulo: "WhatsApp", valor: "+55 (12) 97814-5677", href: "https://wa.me/5512978145677" },
  { id: "github", rotulo: "GitHub", valor: "Devluisgsouza", href: "https://github.com/Devluisgsouza" },
  {
    id: "linkedin",
    rotulo: "LinkedIn",
    valor: "luis-guilherme-de-souza",
    href: "https://www.linkedin.com/in/luis-guilherme-de-souza-7b5a75318",
  },
];

export const email = contatos[0]!.valor;
