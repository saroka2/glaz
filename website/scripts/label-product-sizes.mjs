import sharp from "sharp";
import path from "path";
import { fileURLToPath } from "url";

const dir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../public/images/products",
);

async function label(srcName, out, text) {
  const src = path.join(dir, srcName);
  const meta = await sharp(src).metadata();
  const w = meta.width || 800;
  const h = meta.height || 1000;
  const svg = Buffer.from(
    `<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="${h - 90}" width="${w}" height="90" fill="rgba(0,0,0,0.55)"/><text x="50%" y="${h - 38}" text-anchor="middle" font-family="Georgia, serif" font-size="42" fill="#f5f2ea">${text}</text></svg>`,
  );
  await sharp(src)
    .composite([{ input: svg }])
    .webp({ quality: 86 })
    .toFile(path.join(dir, out));
  console.log("ok", out);
}

await label("card-glossy.webp", "card-glossy-a6.webp", "A6");
await label("card-glossy.webp", "card-glossy-a5.webp", "A5");
await label("card-glossy.webp", "card-glossy-a4.webp", "A4");
await label("card-glossy.webp", "card-glossy-a3.webp", "A3");
await label("card-laminate.webp", "card-laminate-a6.webp", "A6");
await label("card-laminate.webp", "card-laminate-a5.webp", "A5");
await label("card-laminate.webp", "card-laminate-a4.webp", "A4");
