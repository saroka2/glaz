import fs from "fs";

function probe(path) {
  const buf = fs.readFileSync(path);
  const str = buf.toString("latin1");
  // Parse via simple scan for 'tkhd' version 0/1 width height
  let i = 0;
  const sizes = [];
  while ((i = str.indexOf("tkhd", i + 1)) !== -1) {
    const version = buf[i + 4];
    // After matrix (36 bytes) come width/height as 16.16
    const afterFlags = i + 8;
    let cursor;
    if (version === 1) {
      cursor = afterFlags + 8 + 8 + 8 + 4 + 8 + 8 + 2 + 2 + 2 + 2 + 36;
    } else {
      cursor = afterFlags + 4 + 4 + 4 + 4 + 4 + 2 + 2 + 2 + 2 + 36;
    }
    const width = buf.readUInt32BE(cursor) / 65536;
    const height = buf.readUInt32BE(cursor + 4) / 65536;
    if (width > 16 && height > 16 && width < 8000 && height < 8000) {
      sizes.push({ width: Math.round(width), height: Math.round(height) });
    }
  }
  return {
    path,
    mb: +(buf.length / 1024 / 1024).toFixed(2),
    sizes,
  };
}

for (const p of process.argv.slice(2)) {
  console.log(JSON.stringify(probe(p), null, 2));
}
