import type { NextConfig } from "next";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const localNextPackage = path.join(
  projectDir,
  "node_modules",
  "next",
  "package.json",
);
const workspaceRoot = fs.existsSync(localNextPackage)
  ? projectDir
  : path.dirname(projectDir);

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: workspaceRoot,
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  redirects() {
    return [
      {
        source: "/blog/secret-network-africa-cryptocurrency-academy-kenya-blockchain-crypto-adoption",
        destination: "/impact#secret-africa",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
      {
        protocol: "https",
        hostname: "storage.ghost.io",
        pathname:
          "/c/d1/14/d114cb3d-6b95-4710-8c36-fdcbff0ed991/content/images/2026/11/AI-Penetration-Testing.png",
      },
    ],
  },
  turbopack: {
    root: workspaceRoot,
  },
};

export default nextConfig;
