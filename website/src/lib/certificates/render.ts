import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Resvg, type ResvgRenderOptions } from "@resvg/resvg-js";
import sharp from "sharp";
import type { CertificateDesign } from "@/lib/types";
import {
  buildCertificateRuns,
  CERTIFICATE_FONT_WEIGHT,
  type CertificateFont,
  type CertificateTextInput,
  type CertificateTextRun,
} from "@/lib/certificates/layout";

const FONT_DIR = path.join(process.cwd(), "src", "assets", "fonts");
const FONT_FAMILY: Record<CertificateFont, string> = {
  sans: "Manrope",
  script: "Marck Script",
};
const RENDER_SCALE = 2;

/** Vercel functions can only write to the OS temp dir. */
const STORAGE_DIR =
  process.env.CERTIFICATE_DIR ||
  (process.env.VERCEL
    ? path.join(os.tmpdir(), "certificates")
    : path.join(process.cwd(), ".data", "certificates"));

const CERTIFICATE_ID_RE = /^TV-[A-Z0-9]{6,14}$/;

const fontOptions: ResvgRenderOptions["font"] = {
  fontFiles: [
    path.join(FONT_DIR, "Manrope-Medium.ttf"),
    path.join(FONT_DIR, "MarckScript-Regular.ttf"),
  ],
  loadSystemFonts: false,
  defaultFontFamily: FONT_FAMILY.sans,
};

function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function textElement(run: Pick<CertificateTextRun, "text" | "x" | "y" | "fontSize" | "font" | "anchor"> & { color?: string }) {
  return `<text x="${run.x}" y="${run.y}" font-family="${FONT_FAMILY[run.font]}" font-weight="${CERTIFICATE_FONT_WEIGHT[run.font]}" font-size="${run.fontSize}" text-anchor="${run.anchor}"${run.color ? ` fill="${run.color}"` : ""}>${escapeXml(run.text)}</text>`;
}

const measureCache = new Map<string, number>();

function measure(text: string, font: CertificateFont, fontSize: number) {
  const key = `${font}|${fontSize}|${text}`;
  const cached = measureCache.get(key);
  if (cached !== undefined) return cached;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4000" height="300">${textElement({ text, x: 0, y: 200, fontSize, font, anchor: "start" })}</svg>`;
  const box = new Resvg(svg, { font: fontOptions }).getBBox();
  const width = box ? box.x + box.width : 0;
  if (measureCache.size > 2000) measureCache.clear();
  measureCache.set(key, width);
  return width;
}

export async function renderCertificateImage(design: CertificateDesign, input: CertificateTextInput) {
  const { runs } = buildCertificateRuns(design, input, measure);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${design.width}" height="${design.height}" viewBox="0 0 ${design.width} ${design.height}">${runs.map(textElement).join("")}</svg>`;
  const width = design.width * RENDER_SCALE;
  const height = design.height * RENDER_SCALE;
  const overlay = new Resvg(svg, {
    font: fontOptions,
    fitTo: { mode: "width", value: width },
  })
    .render()
    .asPng();

  const background = path.join(process.cwd(), "public", design.image_url);
  return sharp(background)
    .resize(width, height, { kernel: "lanczos3" })
    .composite([{ input: overlay }])
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
}

export async function saveCertificate(id: string, image: Buffer) {
  if (!CERTIFICATE_ID_RE.test(id)) throw new Error("Invalid certificate id");
  await mkdir(STORAGE_DIR, { recursive: true });
  await writeFile(path.join(STORAGE_DIR, `${id}.jpg`), image);
}

export async function readCertificate(id: string) {
  if (!CERTIFICATE_ID_RE.test(id)) return null;
  try {
    return await readFile(path.join(STORAGE_DIR, `${id}.jpg`));
  } catch {
    return null;
  }
}
