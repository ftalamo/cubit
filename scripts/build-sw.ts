/**
 * Generates public/sw.js (the offline service worker) from scripts/sw-template.js with the
 * list of every game page and a version that changes on each deploy. Runs before `next build`.
 * See docs/DECISIONS.md (why not Serwist).
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { appRoutes } from "@/content/routes";

function version(): string {
  const fromEnv = process.env.VERCEL_GIT_COMMIT_SHA;
  if (fromEnv) return fromEnv.slice(0, 12);
  try {
    const sha = execSync("git rev-parse --short=12 HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
    return `${sha}-${Date.now().toString(36)}`;
  } catch {
    return Date.now().toString(36);
  }
}

const staticFiles = [
  "/manifest.webmanifest",
  "/icon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/maskable-192.png",
  "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png",
];

const root = process.cwd();

// Cubi's recorded voice (npm run audio), so narration also works offline.
const audioManifest = join(root, "public/audio/manifest.json");
if (existsSync(audioManifest)) {
  const keys: unknown = JSON.parse(readFileSync(audioManifest, "utf8"));
  staticFiles.push("/audio/manifest.json");
  if (Array.isArray(keys)) for (const key of keys) staticFiles.push(`/audio/${String(key)}.mp3`);
}

const template = readFileSync(join(root, "scripts/sw-template.js"), "utf8");
const out = template
  .replace('"__VERSION__"', JSON.stringify(version()))
  .replace("__ROUTES__", JSON.stringify(appRoutes()))
  .replace("__STATIC__", JSON.stringify(staticFiles));
writeFileSync(join(root, "public/sw.js"), out);
console.log(`sw.js: ${appRoutes().length} pages and ${staticFiles.length} files precached`);
