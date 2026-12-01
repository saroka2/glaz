/**
 * Pure aggregations for the sales dashboard — unit-tested without network.
 */

export function startOfDay(d) {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
}

export function endOfDay(d) {
  const x = new Date(d);
  x.setUTCHours(23, 59, 59, 999);
  return x;
}

/** Resolve period presets to [start, end] ISO strings (UTC day bounds). */
export function resolvePeriod(period, from, to, now = new Date()) {
  const end = endOfDay(now);
  if (period === "custom" && from && to) {
    return { start: startOfDay(from).toISOString(), end: endOfDay(to).toISOString() };
  }
  if (period === "today") {
    return { start: startOfDay(now).toISOString(), end: end.toISOString() };
  }
  if (period === "week") {
    const s = startOfDay(now);
    s.setUTCDate(s.getUTCDate() - 6);
    return { start: s.toISOString(), end: end.toISOString() };
  }
  // month (default)
  const s = startOfDay(now);
  s.setUTCDate(1);
  return { start: s.toISOString(), end: end.toISOString() };
}

export function inRange(iso, startIso, endIso) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= new Date(startIso).getTime() && t <= new Date(endIso).getTime();
}

export function sumAmount(deals) {
  return deals.reduce((acc, d) => acc + (Number(d.amount) || 0), 0);
}

export function dayKey(iso) {
  return new Date(iso).toISOString().slice(0, 10);
}

/**
 * @param {object} input
 * @param {Array} input.wonDeals — closed won deals in period (stageSemanticId S)
 * @param {Array} input.openDeals — in-progress deals (stageSemanticId P)
 * @param {Array} input.users — {id,name,lastName}
 * @param {Record<string,number>} input.plans — managerId -> plan amount
 * @param {Array} input.stages — {statusId,name,sort} for selected funnel
 * @param {string|null} input.categoryId
 */
export function buildDashboard({
  wonDeals,
  openDeals,
  users,
  plans = {},
  stages = [],
  categoryId = null,
  startIso,
  endIso,
}) {
  const filterCat = (list) =>
    categoryId == null || categoryId === ""
      ? list
      : list.filter((d) => String(d.categoryId ?? "0") === String(categoryId));

  const won = filterCat(wonDeals).filter((d) => inRange(d.closedAt, startIso, endIso));
  const open = filterCat(openDeals);

  const revenue = sumAmount(won);
  const pipeline = sumAmount(open);
  const avgCheck = won.length ? revenue / won.length : 0;
  // Conversion: won / (won + still open that existed) — transparent formula for ROP
  const conversionBase = won.length + open.length;
  const conversion = conversionBase ? (won.length / conversionBase) * 100 : 0;

  const byDay = new Map();
  for (const d of won) {
    const k = dayKey(d.closedAt);
    byDay.set(k, (byDay.get(k) || 0) + (Number(d.amount) || 0));
  }
  const revenueByDay = [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date, amount }));

  const stageMap = new Map(stages.map((s) => [s.statusId, s]));
  const funnelByStage = new Map();
  for (const s of stages) {
    funnelByStage.set(s.statusId, {
      stageId: s.statusId,
      name: s.name,
      count: 0,
      amount: 0,
      sort: Number(s.sort) || 0,
    });
  }
  for (const d of open) {
    const id = d.stageId || "UNKNOWN";
    if (!funnelByStage.has(id)) {
      funnelByStage.set(id, {
        stageId: id,
        name: stageMap.get(id)?.name || id,
        count: 0,
        amount: 0,
        sort: 9999,
      });
    }
    const row = funnelByStage.get(id);
    row.count += 1;
    row.amount += Number(d.amount) || 0;
  }
  const funnel = [...funnelByStage.values()].sort((a, b) => a.sort - b.sort);

  const userName = (id) => {
    const u = users.find((x) => String(x.id) === String(id));
    if (!u) return `ID ${id}`;
    return [u.name, u.lastName].filter(Boolean).join(" ") || `ID ${id}`;
  };

  const byManager = new Map();
  for (const d of won) {
    const id = String(d.assignedById ?? "0");
    if (!byManager.has(id)) {
      byManager.set(id, { managerId: id, name: userName(id), fact: 0, count: 0 });
    }
    const row = byManager.get(id);
    row.fact += Number(d.amount) || 0;
    row.count += 1;
  }
  for (const id of Object.keys(plans)) {
    if (!byManager.has(id)) {
      byManager.set(id, { managerId: id, name: userName(id), fact: 0, count: 0 });
    }
  }
  const managers = [...byManager.values()]
    .map((row) => {
      const plan = Number(plans[row.managerId]) || 0;
      const pct = plan > 0 ? (row.fact / plan) * 100 : row.fact > 0 ? 100 : 0;
      return { ...row, plan, pct };
    })
    .sort((a, b) => b.pct - a.pct);

  const managersFactSum = managers.reduce((a, m) => a + m.fact, 0);

  return {
    empty: won.length === 0 && open.length === 0,
    period: { start: startIso, end: endIso },
    kpi: {
      pipeline,
      revenue,
      conversion,
      avgCheck,
      wonCount: won.length,
      openCount: open.length,
    },
    funnel,
    managers,
    managersFactSum,
    revenueByDay,
    currency: won[0]?.currency || open[0]?.currency || "RUB",
  };
}

export function filterDealsForDrill(deals, { kind, stageId, managerId, startIso, endIso, categoryId }) {
  let list = deals;
  if (categoryId != null && categoryId !== "") {
    list = list.filter((d) => String(d.categoryId ?? "0") === String(categoryId));
  }
  if (kind === "won") {
    list = list.filter((d) => inRange(d.closedAt, startIso, endIso));
  }
  if (stageId) list = list.filter((d) => String(d.stageId) === String(stageId));
  if (managerId) list = list.filter((d) => String(d.assignedById) === String(managerId));
  return list;
}
