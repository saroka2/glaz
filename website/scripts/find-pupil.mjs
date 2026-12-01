import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const src = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../public/videos/concept-orbit-frame.jpg",
);

const { data, info } = await sharp(src)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const { width, height, channels } = info;
// Scan lower-left quadrant for dark pupil (low luminance cluster)
const x0 = 0;
const x1 = Math.floor(width * 0.55);
const y0 = Math.floor(height * 0.45);
const y1 = height;

let sumX = 0;
let sumY = 0;
let n = 0;
for (let y = y0; y < y1; y++) {
  for (let x = x0; x < x1; x++) {
    const i = (y * width + x) * channels;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    // pupil/galaxy is dark but may have stars — keep very dark pixels
    if (lum < 28 && b < 50) {
      sumX += x;
      sumY += y;
      n++;
    }
  }
}

if (!n) {
  console.log("no dark cluster", { width, height });
  process.exit(1);
}

const cx = sumX / n;
const cy = sumY / n;
console.log({
  width,
  height,
  samples: n,
  pupilPx: { x: Math.round(cx), y: Math.round(cy) },
  pupilPct: {
    x: +(cx / width).toFixed(4),
    y: +(cy / height).toFixed(4),
  },
  currentFocusPct: { x: 0.26, y: 0.72 },
});

// Also estimate iris radius: walk outward from pupil until blue falls off
function sample(x, y) {
  const xi = Math.max(0, Math.min(width - 1, Math.round(x)));
  const yi = Math.max(0, Math.min(height - 1, Math.round(y)));
  const i = (yi * width + xi) * channels;
  return [data[i], data[i + 1], data[i + 2]];
}

let radius = 0;
for (let r = 4; r < Math.min(width, height) * 0.4; r += 2) {
  let blueish = 0;
  let checks = 0;
  for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
    const [rC, gC, bC] = sample(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    checks++;
    if (bC > rC + 10 && bC > 40 && gC > 30) blueish++;
  }
  if (blueish / checks < 0.25 && r > 40) {
    radius = r;
    break;
  }
  radius = r;
}

console.log({
  irisRadiusPx: radius,
  irisDiameterPctOfMinSide: +((radius * 2) / Math.min(width, height)).toFixed(4),
});
