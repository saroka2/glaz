import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const out = path.join(root, "public", "images", "products");
const src = path.join(root, "public", "images", "eyes", "originals", "eye-28.jpg");

const ORANGE = "#F07A2E";
const BG = "#0a0908";

function formatSvg({ label, wCm, hCm, boxW, boxH }) {
  const W = 900;
  const H = 1125;
  const cx = W / 2;
  const cy = H / 2 + 20;
  const left = cx - boxW / 2;
  const top = cy - boxH / 2;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" fill="${BG}"/>
  <g fill="none" stroke="#2a2622" stroke-width="1.2" opacity="0.9">
    <circle cx="180" cy="220" r="90"/>
    <circle cx="720" cy="260" r="70"/>
    <circle cx="200" cy="920" r="80"/>
    <circle cx="740" cy="880" r="95"/>
  </g>
  <rect x="${left}" y="${top}" width="${boxW}" height="${boxH}" rx="28" ry="28" fill="none" stroke="${ORANGE}" stroke-width="4"/>
  <text x="${cx}" y="${cy + 18}" text-anchor="middle" fill="${ORANGE}" font-family="Arial, Helvetica, sans-serif" font-size="72" font-weight="300">${label}</text>
  <text x="${left + boxW + 28}" y="${cy + 10}" fill="${ORANGE}" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="300">${hCm}</text>
  <text x="${cx}" y="${top + boxH + 56}" text-anchor="middle" fill="${ORANGE}" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="300">${wCm}</text>
</svg>`;
}

async function cropFormat(name, region) {
  await sharp(src)
    .extract(region)
    .resize(900, 1125, { fit: "cover", position: "centre" })
    .webp({ quality: 90 })
    .toFile(path.join(out, `${name}.webp`));
  console.log("crop", name);
}

fs.mkdirSync(out, { recursive: true });

await cropFormat("format-a4", { left: 60, top: 680, width: 760, height: 980 });
await cropFormat("format-a5", { left: 780, top: 700, width: 720, height: 920 });
await cropFormat("format-polaroid", {
  left: 40,
  top: 1480,
  width: 720,
  height: 920,
});
await cropFormat("format-square", {
  left: 780,
  top: 1520,
  width: 740,
  height: 920,
});

const a6 = formatSvg({
  label: "A6",
  wCm: "11см",
  hCm: "15см",
  boxW: 320,
  boxH: 450,
});
await sharp(Buffer.from(a6))
  .webp({ quality: 90 })
  .toFile(path.join(out, "format-a6.webp"));
console.log("synth format-a6");

for (const f of fs.readdirSync(out)) {
  if (f.startsWith("probe") || f.startsWith("_eye")) {
    fs.unlinkSync(path.join(out, f));
  }
}

console.log("done", fs.readdirSync(out));
