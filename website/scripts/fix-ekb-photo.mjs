import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const candidates = [
  path.join(
    process.env.USERPROFILE || "",
    "Downloads",
    "Telegram Desktop",
    "IMG_5548.PNG",
  ),
  path.join(
    process.env.USERPROFILE || "",
    "Downloads",
    "Telegram Desktop",
    "IMG_5546.PNG",
  ),
  path.join(
    process.env.USERPROFILE || "",
    "Downloads",
    "Telegram Desktop",
    "IMG_5543.PNG",
  ),
  String.raw`C:\Users\паха\Desktop\точка взгляда\tg-inbox\inbox\media\20261207-230957_152_IMG_5548.PNG`,
  String.raw`C:\Users\паха\Desktop\точка взгляда\tg-inbox\inbox\media\20261207-230959_154_IMG_5546.PNG`,
  String.raw`C:\Users\паха\Desktop\точка взгляда\tg-inbox\inbox\media\20261207-230959_153_IMG_5543.PNG`,
  String.raw`C:\Users\паха\.cursor\projects\c-Users-Desktop\assets\_____________________________________-05a8aea0-b147-4184-8392-8eccbd953ed8.jpg`,
  "public/images/branches/ekb-mega-v3.webp",
  "public/images/branches/ekb-mega-v2.jpg",
];

for (const f of candidates) {
  if (!fs.existsSync(f)) {
    console.log("MISS", path.basename(f));
    continue;
  }
  const m = await sharp(f).metadata();
  console.log(
    `${m.width}x${m.height}`,
    `${Math.round(fs.statSync(f).size / 1024)}kb`,
    path.basename(f),
  );
}
