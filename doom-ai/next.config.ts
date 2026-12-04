import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: __dirname },
  async headers() {
    return [{
      source: "/doom-ai/:asset*",
      headers: [{ key: "Cross-Origin-Resource-Policy", value: "cross-origin" }],
    }];
  },
};

export default config;
