import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const publicDir = new URL("../showcase/public/", import.meta.url);
await mkdir(new URL("vendor/pdfjs/", publicDir), { recursive: true });
await copyFile(require.resolve("pdfjs-dist/build/pdf.worker.min.mjs"), new URL("vendor/pdfjs/pdf.worker.min.mjs", publicDir));
for (const file of ["beacon-mark.svg", "favicon.svg"]) {
  await copyFile(new URL("../public/" + file, import.meta.url), new URL(file, publicDir));
}
const commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: publicDir, encoding: "utf8" }).trim();
await writeFile(new URL("release.json", publicDir), JSON.stringify({ commit, mode: "public-replay" }) + "\n");
