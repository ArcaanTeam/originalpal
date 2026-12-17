import type { NextConfig } from "next";
import { assertRequiredEnv } from "@/lib/infrastructure/env";

// Next loads .env before evaluating this file.
assertRequiredEnv();

const nextConfig: NextConfig = {
  // Keep canonical and description tags inside the initial head for HTML consumers.
  htmlLimitedBots: /.*/,
  output: "standalone",
  serverExternalPackages: ["pg"],
  reactCompiler: true,
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
