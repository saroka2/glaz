import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDashboard,
  filterDealsForDrill,
  resolvePeriod,
} from "./lib/aggregate.js";
import {
  fetchCategories,
  fetchOpenDeals,
  fetchStages,
  fetchUsers,
  fetchWonDeals,
} from "./lib/bx.js";
import { readPlans, writePlans } from "./lib/plans.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

function authFromReq(req) {
  return req.get("x-vibe-authorization") || req.get("authorization") || "";
}

function money(n, currency = "RUB") {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/meta", async (req, res) => {
  try {
    const auth = authFromReq(req);
    const categories = await fetchCategories(auth);
    res.json({ success: true, data: { categories } });
  } catch (e) {
    res.status(e.status || 500).json({
      success: false,
      error: e.message,
      payload: e.payload || null,
    });
  }
});

app.get("/api/dashboard", async (req, res) => {
  try {
    const auth = authFromReq(req);
    const period = String(req.query.period || "month");
    const from = req.query.from ? String(req.query.from) : null;
    const to = req.query.to ? String(req.query.to) : null;
    const categoryId =
      req.query.categoryId === undefined || req.query.categoryId === ""
        ? null
        : String(req.query.categoryId);
    const currency = req.query.currency ? String(req.query.currency) : null;

    const { start, end } = resolvePeriod(period, from, to);
    const [wonDeals, openDeals, users, categories] = await Promise.all([
      fetchWonDeals({ start, end, currency, categoryId, authHeader: auth }),
      fetchOpenDeals({ categoryId, authHeader: auth }),
      fetchUsers(auth),
      fetchCategories(auth),
    ]);

    const catForStages =
      categoryId != null
        ? categoryId
        : categories[0]
          ? String(categories[0].id ?? categories[0].categoryId ?? "0")
          : "0";
    const stages = await fetchStages(catForStages, auth);
    const plans = readPlans();

    const dash = buildDashboard({
      wonDeals,
      openDeals,
      users,
      plans,
      stages: stages.map((s) => ({
        statusId: s.statusId || s.id,
        name: s.name || s.statusId,
        sort: s.sort ?? s.sortOrder ?? 0,
      })),
      categoryId,
      startIso: start,
      endIso: end,
    });

    res.json({
      success: true,
      data: {
        ...dash,
        labels: {
          pipeline: money(dash.kpi.pipeline, dash.currency),
          revenue: money(dash.kpi.revenue, dash.currency),
          avgCheck: money(dash.kpi.avgCheck, dash.currency),
          conversion: `${dash.kpi.conversion.toFixed(1)}%`,
        },
        formulas: {
          conversion:
            "Конверсия = закрытые успешно / (успешные + в работе) × 100% за выбранные фильтры",
          avgCheck: "Средний чек = выручка / число успешных сделок за период",
        },
        categories,
        filters: { period, from, to, categoryId, start, end },
      },
    });
  } catch (e) {
    res.status(e.status || 500).json({
      success: false,
      error: e.message,
      payload: e.payload || null,
    });
  }
});

app.get("/api/drill", async (req, res) => {
  try {
    const auth = authFromReq(req);
    const kind = String(req.query.kind || "open"); // open | won
    const stageId = req.query.stageId ? String(req.query.stageId) : null;
    const managerId = req.query.managerId ? String(req.query.managerId) : null;
    const period = String(req.query.period || "month");
    const from = req.query.from ? String(req.query.from) : null;
    const to = req.query.to ? String(req.query.to) : null;
    const categoryId =
      req.query.categoryId === undefined || req.query.categoryId === ""
        ? null
        : String(req.query.categoryId);
    const { start, end } = resolvePeriod(period, from, to);

    const deals =
      kind === "won"
        ? await fetchWonDeals({ start, end, categoryId, authHeader: auth })
        : await fetchOpenDeals({ categoryId, authHeader: auth });

    const list = filterDealsForDrill(deals, {
      kind,
      stageId,
      managerId,
      startIso: start,
      endIso: end,
      categoryId,
    }).slice(0, 200);

    res.json({ success: true, data: { deals: list, total: list.length } });
  } catch (e) {
    res.status(e.status || 500).json({
      success: false,
      error: e.message,
      payload: e.payload || null,
    });
  }
});

app.get("/api/plans", (_req, res) => {
  res.json({ success: true, data: readPlans() });
});

app.put("/api/plans", (req, res) => {
  const next = writePlans(req.body?.plans || req.body || {});
  res.json({ success: true, data: next });
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`sales-dashboard listening on ${PORT}`);
});
