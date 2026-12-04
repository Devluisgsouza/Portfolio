import type { NextConfig } from "next";

const config: NextConfig = {
  // Site 100% estático: a Netlify só serve a pasta out/.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: false,
};

export default config;
