import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const src = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../public/videos/concept-orbit-frame.jpg",
);

const img = sharp(src);
const { width, height } = await img.metadata();
const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const ch = info.channels;

function at(x, y) {
  const i = (y * width + x) * ch;
  return [data[i], data[i + 1], data[i + 2]];
}

function lum(x, y) {
  const [r, g, b] = at(x, y);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Find circular blue iris blobs via coarse grid of local darkness centers
const candidates = [];
for (let y = Math.floor(height * 0.5); y < height * 0.9; y += 8) {
  for (let x = Math.floor(width * 0.05); x < width * 0.5; x += 8) {
    if (lum(x, y) > 35) continue;
    // require surrounding blue ring
    let blue = 0;
    for (const r of [40, 70, 100]) {
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
        const xx = Math.round(x + Math.cos(a) * r);
        const yy = Math.round(y + Math.sin(a) * r);
        if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
        const [rr, , bb] = at(xx, yy);
        if (bb > rr + 8 && bb > 50) blue++;
      }
    }
    if (blue > 18) candidates.push({ x, y, blue, L: lum(x, y) });
  }
}

candidates.sort((a, b) => a.L - b.L || b.blue - a.blue);
const best = candidates[0];
console.log({ width, height, candidateCount: candidates.length, best });

if (!best) process.exit(1);

// refine centroid in neighborhood
let sx = 0,
  sy = 0,
  n = 0;
for (let y = best.y - 30; y <= best.y + 30; y++) {
  for (let x = best.x - 30; x <= best.x + 30; x++) {
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    if (lum(x, y) < 40) {
      sx += x;
      sy += y;
      n++;
    }
  }
}
const cx = sx / n;
const cy = sy / n;

// iris outer edge: where blue drops while moving outward
const edgeSamples = [];
for (let a = 0; a < Math.PI * 2; a += Math.PI / 16) {
  let lastBlue = 20;
  for (let r = 20; r < 360; r += 2) {
    const xx = Math.round(cx + Math.cos(a) * r);
    const yy = Math.round(cy + Math.sin(a) * r);
    if (xx < 0 || yy < 0 || xx >= width || yy >= height) {
      edgeSamples.push(r);
      break;
    }
    const [rr, gg, bb] = at(xx, yy);
    const isBlue = bb > rr + 5 && bb > 45 && gg > 25;
    if (!isBlue && r > lastBlue + 10) {
      edgeSamples.push(r);
      break;
    }
    if (isBlue) lastBlue = r;
  }
}
edgeSamples.sort((a, b) => a - b);
const irisR = edgeSamples[Math.floor(edgeSamples.length / 2)] || 0;

console.log({
  pupilPct: { x: +(cx / width).toFixed(4), y: +(cy / height).toFixed(4) },
  pupilPx: { x: Math.round(cx), y: Math.round(cy) },
  irisRadiusPx: irisR,
  irisDiameterOverFrameMin: +((irisR * 2) / Math.min(width, height)).toFixed(4),
  // recommended media scale so iris diameter ~= 78% of circle
  recommendedScalePct: Math.round((0.78 / ((irisR * 2) / Math.min(width, height))) * 100),
});
