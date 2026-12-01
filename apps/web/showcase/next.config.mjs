import { readFile } from "node:fs/promises";

const basePath = process.env.BEACON_BASE_PATH ?? "/financial-research-decision-chain";
if (basePath && !/^\/[A-Za-z0-9._-]+$/.test(basePath)) {
  throw new Error("BEACON_BASE_PATH must be empty or one repository path segment");
}

const config = {
  output: "export",
  async generateBuildId() {
    const release = JSON.parse(await readFile(new URL("./public/release.json", import.meta.url), "utf8"));
    return release.commit;
  },
  trailingSlash: true,
  basePath,
  env: {
    NEXT_PUBLIC_BEACON_BASE_PATH: basePath,
    NEXT_PUBLIC_BEACON_SHOWCASE: "true",
  },
};

export default config;
