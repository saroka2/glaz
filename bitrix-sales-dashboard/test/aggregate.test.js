import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildDashboard,
  filterDealsForDrill,
  inRange,
  resolvePeriod,
} from "../lib/aggregate.js";

const users = [
  { id: "1", name: "Анна", lastName: "Иванова" },
  { id: "2", name: "Борис", lastName: "Петров" },
];

const stages = [
  { statusId: "NEW", name: "Новая", sort: 10 },
  { statusId: "PREPARATION", name: "Подготовка", sort: 20 },
];

describe("resolvePeriod / inRange", () => {
  it("includes boundary seconds of the range", () => {
    const now = new Date("2026-03-15T12:00:00.000Z");
    const { start, end } = resolvePeriod("today", null, null, now);
    assert.equal(inRange(start, start, end), true);
    assert.equal(inRange(end, start, end), true);
    assert.equal(inRange("2026-03-14T23:59:59.000Z", start, end), false);
  });
});

describe("buildDashboard", () => {
  it("computes KPI, funnel and manager fact (happy path)", () => {
    const start = "2026-03-01T00:00:00.000Z";
    const end = "2026-03-31T23:59:59.999Z";
    const wonDeals = [
      {
        id: "10",
        amount: 1000,
        currency: "RUB",
        closedAt: "2026-03-05T10:00:00.000Z",
        assignedById: "1",
        stageId: "WON",
        categoryId: "0",
      },
      {
        id: "11",
        amount: 500,
        currency: "RUB",
        closedAt: "2026-03-20T10:00:00.000Z",
        assignedById: "2",
        stageId: "WON",
        categoryId: "0",
      },
    ];
    const openDeals = [
      {
        id: "20",
        amount: 300,
        currency: "RUB",
        stageId: "NEW",
        assignedById: "1",
        categoryId: "0",
      },
      {
        id: "21",
        amount: 200,
        currency: "RUB",
        stageId: "PREPARATION",
        assignedById: "2",
        categoryId: "0",
      },
    ];
    const dash = buildDashboard({
      wonDeals,
      openDeals,
      users,
      plans: { "1": 2000, "2": 400 },
      stages,
      categoryId: "0",
      startIso: start,
      endIso: end,
    });

    assert.equal(dash.kpi.revenue, 1500);
    assert.equal(dash.kpi.pipeline, 500);
    assert.equal(dash.kpi.wonCount, 2);
    assert.equal(dash.kpi.avgCheck, 750);
    assert.ok(Math.abs(dash.kpi.conversion - 50) < 0.01);
    assert.equal(dash.managersFactSum, dash.kpi.revenue);
    assert.equal(dash.funnel.find((f) => f.stageId === "NEW").count, 1);
    assert.equal(dash.managers.find((m) => m.managerId === "2").pct, 125);
    assert.equal(dash.empty, false);
  });

  it("handles empty selection without throwing", () => {
    const dash = buildDashboard({
      wonDeals: [],
      openDeals: [],
      users,
      plans: {},
      stages,
      startIso: "2026-01-01T00:00:00.000Z",
      endIso: "2026-01-31T23:59:59.999Z",
    });
    assert.equal(dash.empty, true);
    assert.equal(dash.kpi.revenue, 0);
    assert.equal(dash.managers.length, 0);
    assert.deepEqual(dash.revenueByDay, []);
  });
});

describe("pagination-style merge", () => {
  it("concatenates multi-page deal arrays before aggregate", () => {
    const page1 = [
      {
        id: "1",
        amount: 100,
        closedAt: "2026-03-01T00:00:00.000Z",
        assignedById: "1",
        categoryId: "0",
        stageId: "WON",
        currency: "RUB",
      },
    ];
    const page2 = [
      {
        id: "2",
        amount: 50,
        closedAt: "2026-03-02T00:00:00.000Z",
        assignedById: "1",
        categoryId: "0",
        stageId: "WON",
        currency: "RUB",
      },
    ];
    const merged = [...page1, ...page2];
    const dash = buildDashboard({
      wonDeals: merged,
      openDeals: [],
      users,
      plans: { "1": 200 },
      stages,
      startIso: "2026-03-01T00:00:00.000Z",
      endIso: "2026-03-31T23:59:59.999Z",
    });
    assert.equal(dash.kpi.revenue, 150);
    assert.equal(dash.managers[0].fact, 150);
  });
});

describe("filterDealsForDrill", () => {
  it("filters by stage and manager", () => {
    const deals = [
      { id: "1", stageId: "NEW", assignedById: "1", categoryId: "0", amount: 1 },
      { id: "2", stageId: "NEW", assignedById: "2", categoryId: "0", amount: 2 },
      { id: "3", stageId: "PREP", assignedById: "1", categoryId: "0", amount: 3 },
    ];
    const list = filterDealsForDrill(deals, {
      kind: "open",
      stageId: "NEW",
      managerId: "1",
      categoryId: "0",
    });
    assert.equal(list.length, 1);
    assert.equal(list[0].id, "1");
  });
});
