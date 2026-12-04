import next from "eslint-config-next";

const config = [
  ...next,
  { ignores: [".next/**", "out/**", "node_modules/**", ".superpowers/**", "scripts/**"] },
];

export default config;
