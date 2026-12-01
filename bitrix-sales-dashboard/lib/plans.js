import fs from "node:fs";
import path from "node:path";

const DATA_DIR = process.env.PLANS_DIR || path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "plans.json");

function ensure() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(FILE)) fs.writeFileSync(FILE, "{}\n", "utf8");
}

export function readPlans() {
  ensure();
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return {};
  }
}

export function writePlans(plans) {
  ensure();
  const clean = {};
  for (const [k, v] of Object.entries(plans || {})) {
    const n = Number(v);
    if (Number.isFinite(n) && n >= 0) clean[String(k)] = n;
  }
  fs.writeFileSync(FILE, JSON.stringify(clean, null, 2) + "\n", "utf8");
  return clean;
}
