import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const dirs = [
  String.raw`C:\Users\паха\Desktop\точка взгляда\tg-inbox\inbox\media`,
  path.join(process.env.USERPROFILE || "", "Downloads", "Telegram Desktop"),
];

const hits = [];
for (const dir of dirs) {
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    if (!/\.(jpe?g|png|webp)$/i.test(name)) continue;
    const full = path.join(dir, name);
    try {
      const m = await sharp(full).metadata();
      if (!m.width || !m.height) continue;
      if (m.width >= 1400 && m.width >= m.height) {
        hits.push({
          w: m.width,
          h: m.height,
          kb: Math.round(fs.statSync(full).size / 1024),
          full,
          name,
        });
      }
    } catch {
      // ignore
    }
  }
}
hits.sort((a, b) => b.w * b.h - a.w * a.h);
for (const h of hits.slice(0, 25)) {
  console.log(`${h.w}x${h.h} ${h.kb}kb ${h.name}`);
}
console.log("total landscape large", hits.length);
