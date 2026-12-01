import fs from "fs";

const j = JSON.parse(
  fs.readFileSync(
    "C:/Users/паха/.cursor/browser-logs/cdp-response-Runtime.evaluate-2026-11-27T09-39-26-379Z.json",
    "utf8",
  ),
);
const s = j.result?.value || j.result?.result?.value || "";
const idx = String(s).indexOf("base64,");
if (idx < 0) {
  console.error("no base64", String(s).slice(0, 200));
  process.exit(1);
}
const b64 = String(s).slice(idx + 7);
const out =
  "c:/Users/паха/Desktop/точка взгляда/website/public/videos/concept-orbit-frame.jpg";
fs.writeFileSync(out, Buffer.from(b64, "base64"));
console.log("ok", out, fs.statSync(out).size);
