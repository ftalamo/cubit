/**
 * Pre-records Cubi's voice: every narration line → public/audio/<key>.mp3 + manifest.json.
 *
 *   npm run audio            (only new or changed lines)
 *   npm run audio -- --force (everything again)
 *
 * Runs on the developer's computer (Windows, macOS or Linux), never in the game:
 * downloads the open-source Piper TTS engine (GitHub) and a Spanish voice (Hugging Face)
 * into .cache/tts once, synthesizes locally, raises the pitch a little so Cubi sounds
 * friendlier, and encodes small MP3s. The game plays them offline and falls back to the
 * device voice for anything not recorded (docs/DECISIONS.md).
 *
 * Options (environment variables):
 *   PIPER_VOICE  voice name, default es_MX-claude-high (try es_AR-daniela-high, es_ES-sharvard-medium)
 *   PIPER_MODEL  path to a local .onnx voice (skips the voice download)
 *   CUBI_PITCH   pitch factor, default 1.18 (1 = natural voice)
 *   CUBI_SPEED   speaking speed factor, default 0.92 (lower = slower)
 */
import { execFileSync, spawn } from "node:child_process";
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { narrationLines } from "@/content/narration";
import { narrationKey } from "@/lib/audio/narrationKey";
import { cubify, encodeMp3, parseWav } from "./audio-utils";

const ROOT = process.cwd();
const OUT = join(ROOT, "public/audio");
const CACHE = join(ROOT, ".cache/tts");
const WAV_DIR = join(CACHE, "wav");
const PIPER_RELEASE = "https://github.com/rhasspy/piper/releases/download/2023.11.14-2";

const VOICE = process.env.PIPER_VOICE ?? "es_MX-claude-high";
const PITCH = Number(process.env.CUBI_PITCH ?? "1.18");
const SPEED = Number(process.env.CUBI_SPEED ?? "0.92");
const FORCE = process.argv.includes("--force");

function log(message: string) {
  console.log(`[audio] ${message}`);
}

async function download(url: string, file: string) {
  log(`descargando ${url}`);
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`No se pudo descargar ${url} (HTTP ${res.status})`);
  await pipeline(Readable.fromWeb(res.body as never), createWriteStream(file));
}

/** Downloads and unpacks Piper for this platform; returns the executable path. */
async function ensurePiper(): Promise<string> {
  const dir = join(CACHE, "piper");
  const exe = join(dir, process.platform === "win32" ? "piper.exe" : "piper");
  if (existsSync(exe)) return exe;
  const asset =
    process.platform === "win32"
      ? "piper_windows_amd64.zip"
      : process.platform === "darwin"
        ? process.arch === "arm64"
          ? "piper_macos_aarch64.tar.gz"
          : "piper_macos_x64.tar.gz"
        : process.arch === "arm64"
          ? "piper_linux_aarch64.tar.gz"
          : "piper_linux_x86_64.tar.gz";
  mkdirSync(CACHE, { recursive: true });
  const archive = join(CACHE, asset);
  if (!existsSync(archive)) await download(`${PIPER_RELEASE}/${asset}`, archive);
  // bsdtar (built into Windows 10+, macOS) and GNU tar both unpack these archives.
  execFileSync("tar", ["-xf", archive, "-C", CACHE], { stdio: "inherit" });
  if (!existsSync(exe)) throw new Error(`No encontré Piper en ${exe}`);
  return exe;
}

/** Downloads the voice model (es_MX-claude-high → es/es_MX/claude/high/…). */
async function ensureVoice(): Promise<string> {
  if (process.env.PIPER_MODEL) return process.env.PIPER_MODEL;
  const match = /^([a-z]{2})_([A-Z]{2})-(.+)-(x_low|low|medium|high)$/.exec(VOICE);
  if (!match) throw new Error(`Nombre de voz inválido: ${VOICE}`);
  const [, lang, region, name, quality] = match;
  const base = `https://huggingface.co/rhasspy/piper-voices/resolve/main/${lang}/${lang}_${region}/${name}/${quality}/${VOICE}`;
  const model = join(CACHE, `${VOICE}.onnx`);
  mkdirSync(CACHE, { recursive: true });
  if (!existsSync(model)) await download(`${base}.onnx`, model);
  if (!existsSync(`${model}.json`)) await download(`${base}.onnx.json`, `${model}.json`);
  return model;
}

/** Synthesizes every line with a single Piper process (JSON lines on stdin). */
async function synthesize(piper: string, model: string, todo: { key: string; text: string }[]) {
  rmSync(WAV_DIR, { recursive: true, force: true });
  mkdirSync(WAV_DIR, { recursive: true });
  const args = [
    "--model",
    model,
    "--json-input",
    "--length_scale",
    String(PITCH / SPEED),
    "--sentence_silence",
    "0.15",
    "--quiet",
  ];
  await new Promise<void>((resolve, reject) => {
    const child = spawn(piper, args, { stdio: ["pipe", "ignore", "inherit"] });
    child.on("error", reject);
    child.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`Piper terminó con ${code}`)),
    );
    for (const { key, text } of todo) {
      child.stdin.write(`${JSON.stringify({ text, output_file: join(WAV_DIR, `${key}.wav`) })}\n`);
    }
    child.stdin.end();
  });
}

async function main() {
  const lines = narrationLines();
  const entries = new Map(lines.map((text) => [narrationKey(text), text]));
  mkdirSync(OUT, { recursive: true });

  const settingsFile = join(OUT, "voice.json");
  const settings = { voice: process.env.PIPER_MODEL ? "local" : VOICE, pitch: PITCH, speed: SPEED };
  const previous = existsSync(settingsFile) ? readFileSync(settingsFile, "utf8") : "";
  const changed = previous !== `${JSON.stringify(settings)}\n`;

  const todo = [...entries]
    .filter(([key]) => FORCE || changed || !existsSync(join(OUT, `${key}.mp3`)))
    .map(([key, text]) => ({ key, text }));
  log(`${entries.size} frases; ${todo.length} por grabar con ${settings.voice}`);

  if (todo.length) {
    const piper = await ensurePiper();
    const model = await ensureVoice();
    await synthesize(piper, model, todo);
    let done = 0;
    for (const { key } of todo) {
      const wav = join(WAV_DIR, `${key}.wav`);
      if (!existsSync(wav)) continue;
      writeFileSync(join(OUT, `${key}.mp3`), encodeMp3(cubify(parseWav(readFileSync(wav)), PITCH)));
      done += 1;
    }
    log(`${done} grabadas`);
  }

  // Remove clips of lines that no longer exist, then write the manifest the game reads.
  for (const file of readdirSync(OUT)) {
    if (file.endsWith(".mp3") && !entries.has(file.slice(0, -4))) rmSync(join(OUT, file));
  }
  const keys = readdirSync(OUT)
    .filter((f) => f.endsWith(".mp3"))
    .map((f) => f.slice(0, -4))
    .sort();
  writeFileSync(join(OUT, "manifest.json"), `${JSON.stringify(keys)}\n`);
  writeFileSync(settingsFile, `${JSON.stringify(settings)}\n`);
  const bytes = keys.reduce((sum, k) => sum + readFileSync(join(OUT, `${k}.mp3`)).length, 0);
  log(`listo: ${keys.length} audios, ${(bytes / 1024 / 1024).toFixed(1)} MB en public/audio`);
}

main().catch((error: unknown) => {
  console.error(`[audio] ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
});
