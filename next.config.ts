import type { NextConfig } from "next";

const config: NextConfig = {
  // Site 100% estático: a Vercel só serve a pasta out/.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: false,
};

export default config;
