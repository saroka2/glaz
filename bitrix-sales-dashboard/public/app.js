const $ = (id) => document.getElementById(id);

const state = {
  funnelMode: "amount",
  dashboard: null,
};

function authHeaders() {
  const headers = {};
  // Transparent auth from Bitrix24 placement gateway
  if (window.BX24?.getAuth) {
    try {
      const a = window.BX24.getAuth();
      if (a?.access_token) headers["Authorization"] = `Bearer ${a.access_token}`;
    } catch {
      /* ignore */
    }
  }
  return headers;
}

async function api(path, opts = {}) {
  const res = await fetch(path, {
    ...opts,
    headers: {
      ...(opts.headers || {}),
      ...authHeaders(),
    },
  });
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.error || `HTTP ${res.status}`);
  }
  return json.data;
}

function money(n, currency = "RUB") {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);
}

function showStatus(msg) {
  const el = $("status");
  if (!msg) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.hidden = false;
  el.textContent = msg;
}

function qs() {
  const period = $("period").value;
  const categoryId = $("category").value;
  const p = new URLSearchParams({ period });
  if (categoryId) p.set("categoryId", categoryId);
  if (period === "custom") {
    if ($("from").value) p.set("from", $("from").value);
    if ($("to").value) p.set("to", $("to").value);
  }
  return p;
}

function renderKpi(d) {
  const { kpi, labels, formulas, filters } = d;
  const periodLabel = `${filters.start.slice(0, 10)} — ${filters.end.slice(0, 10)}`;
  $("kpi").innerHTML = `
    <div class="kpi"><div class="label">В работе</div><div class="value">${labels.pipeline}</div><div class="hint">${kpi.openCount} сделок · сейчас</div></div>
    <div class="kpi"><div class="label">Выручка</div><div class="value">${labels.revenue}</div><div class="hint">${periodLabel}</div></div>
    <div class="kpi" title="${formulas.conversion}"><div class="label">Конверсия</div><div class="value">${labels.conversion}</div><div class="hint">${formulas.conversion}</div></div>
    <div class="kpi" title="${formulas.avgCheck}"><div class="label">Средний чек</div><div class="value">${labels.avgCheck}</div><div class="hint">${formulas.avgCheck}</div></div>
  `;
}

function renderFunnel(d) {
  const rows = d.funnel || [];
  const mode = state.funnelMode;
  const max = Math.max(1, ...rows.map((r) => (mode === "count" ? r.count : r.amount)));
  $("funnel").innerHTML = rows
    .map((r) => {
      const val = mode === "count" ? r.count : r.amount;
      const pct = Math.round((val / max) * 100);
      const right = mode === "count" ? String(r.count) : money(r.amount, d.currency);
      return `<div class="funnel-row" data-stage="${r.stageId}">
        <span>${escapeHtml(r.name)}</span>
        <div class="bar"><span style="width:${pct}%"></span></div>
        <strong>${right}</strong>
      </div>`;
    })
    .join("");
  $("funnel").querySelectorAll(".funnel-row").forEach((el) => {
    el.addEventListener("click", () =>
      openDrill({
        title: `Стадия: ${el.querySelector("span").textContent}`,
        kind: "open",
        stageId: el.dataset.stage,
      }),
    );
  });
}

function renderChart(d) {
  const days = d.revenueByDay || [];
  $("revenueTotal").textContent = days.length
    ? `Итого ${money(d.kpi.revenue, d.currency)}`
    : "";
  if (!days.length) {
    $("chart").innerHTML = `<p class="muted">Нет закрытых сделок за период</p>`;
    return;
  }
  const max = Math.max(1, ...days.map((x) => x.amount));
  $("chart").innerHTML = days
    .map((x) => {
      const h = Math.max(4, Math.round((x.amount / max) * 140));
      return `<div class="col" title="${x.date}: ${money(x.amount, d.currency)}"><i style="height:${h}px"></i><em>${x.date.slice(5)}</em></div>`;
    })
    .join("");
}

function renderManagers(d) {
  const rows = d.managers || [];
  $("managers").innerHTML = rows
    .map((m) => {
      const cls = m.plan > 0 && m.pct < 80 ? "bad" : m.pct >= 100 ? "good" : "";
      return `<tr class="clickable" data-manager="${m.managerId}">
        <td>${escapeHtml(m.name)}</td>
        <td>${money(m.plan, d.currency)}</td>
        <td>${money(m.fact, d.currency)}</td>
        <td class="${cls}">${m.pct.toFixed(0)}%</td>
      </tr>`;
    })
    .join("");
  $("managers").querySelectorAll("tr").forEach((tr) => {
    tr.addEventListener("click", () =>
      openDrill({
        title: `Менеджер: ${tr.children[0].textContent}`,
        kind: "won",
        managerId: tr.dataset.manager,
      }),
    );
  });
}

function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function openDrill({ title, kind, stageId, managerId }) {
  $("drillTitle").textContent = title;
  $("drillBody").innerHTML = `<p class="muted">Загрузка…</p>`;
  $("drill").showModal();
  try {
    const p = qs();
    p.set("kind", kind);
    if (stageId) p.set("stageId", stageId);
    if (managerId) p.set("managerId", managerId);
    const data = await api(`/api/drill?${p}`);
    if (!data.deals.length) {
      $("drillBody").innerHTML = `<p class="muted">Сделок не найдено</p>`;
      return;
    }
    $("drillBody").innerHTML = data.deals
      .map(
        (d) => `<div class="deal"><strong>#${escapeHtml(d.id)}</strong> ${escapeHtml(d.title || "Без названия")}<div class="muted">${money(d.amount, d.currency)} · ${escapeHtml(d.stageId || "")}</div></div>`,
      )
      .join("");
  } catch (e) {
    $("drillBody").innerHTML = `<p class="bad">${escapeHtml(e.message)}</p>`;
  }
}

async function loadMeta() {
  const data = await api("/api/meta");
  const sel = $("category");
  const cur = sel.value;
  sel.innerHTML = `<option value="">Все</option>`;
  for (const c of data.categories || []) {
    const id = c.id ?? c.categoryId ?? "0";
    const name = c.name || c.title || `Воронка ${id}`;
    const opt = document.createElement("option");
    opt.value = String(id);
    opt.textContent = name;
    sel.appendChild(opt);
  }
  if ([...sel.options].some((o) => o.value === cur)) sel.value = cur;
}

async function loadDashboard() {
  showStatus("");
  try {
    const data = await api(`/api/dashboard?${qs()}`);
    state.dashboard = data;
    $("empty").hidden = !data.empty;
    renderKpi(data);
    renderFunnel(data);
    renderChart(data);
    renderManagers(data);
  } catch (e) {
    showStatus(`Не удалось загрузить данные: ${e.message}`);
  }
}

async function openPlans() {
  const d = state.dashboard;
  if (!d) return;
  const plans = await api("/api/plans");
  const ids = new Set([
    ...Object.keys(plans),
    ...(d.managers || []).map((m) => m.managerId),
  ]);
  $("plansBody").innerHTML = [...ids]
    .map((id) => {
      const name = d.managers.find((m) => m.managerId === id)?.name || `ID ${id}`;
      const val = plans[id] ?? 0;
      return `<div class="plan-row"><span>${escapeHtml(name)}</span><input data-id="${id}" type="number" min="0" step="100" value="${val}" /></div>`;
    })
    .join("");
  $("plansDlg").showModal();
}

$("period").addEventListener("change", () => {
  $("customRange").classList.toggle("hidden", $("period").value !== "custom");
  loadDashboard();
});
$("category").addEventListener("change", loadDashboard);
$("refresh").addEventListener("click", loadDashboard);
$("from").addEventListener("change", () => $("period").value === "custom" && loadDashboard());
$("to").addEventListener("change", () => $("period").value === "custom" && loadDashboard());
document.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".seg-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.funnelMode = btn.dataset.funnel;
    if (state.dashboard) renderFunnel(state.dashboard);
  });
});
$("editPlans").addEventListener("click", openPlans);
$("plansForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const plans = {};
  $("plansBody").querySelectorAll("input[data-id]").forEach((inp) => {
    plans[inp.dataset.id] = Number(inp.value) || 0;
  });
  await api("/api/plans", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plans }),
  });
  $("plansDlg").close();
  loadDashboard();
});

async function boot() {
  try {
    if (window.BX24?.init) {
      await new Promise((resolve) => window.BX24.init(resolve));
    }
  } catch {
    /* standalone preview */
  }
  await loadMeta();
  await loadDashboard();
}

boot();
