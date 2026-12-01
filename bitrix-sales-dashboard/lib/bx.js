const API_BASE = process.env.VIBE_API_BASE || "https://vibecode.bitrix24.tech";

function getAppKey() {
  return process.env.VIBE_APP_KEY || process.env.VIBE_API_KEY || "";
}

export async function bxFetch(path, { method = "GET", body, authHeader } = {}) {
  const key = getAppKey();
  if (!key) {
    const err = new Error("MISSING_API_KEY");
    err.status = 500;
    throw err;
  }
  const headers = {
    "X-Api-Key": key,
    Accept: "application/json",
  };
  if (authHeader) headers.Authorization = authHeader;
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json;
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(json?.error?.message || json?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.payload = json;
    throw err;
  }
  return json;
}

/** Collect all pages from list endpoints with meta.hasMore */
export async function fetchAllPages(buildPath, authHeader, { maxPages = 50 } = {}) {
  const items = [];
  let page = 1;
  for (; page <= maxPages; page++) {
    const sep = buildPath.includes("?") ? "&" : "?";
    const json = await bxFetch(`${buildPath}${sep}page=${page}`, { authHeader });
    const chunk = Array.isArray(json.data) ? json.data : [];
    items.push(...chunk);
    if (!json.meta?.hasMore) break;
  }
  return items;
}

export async function fetchWonDeals({ start, end, currency, categoryId, authHeader }) {
  const params = new URLSearchParams();
  params.set("filter[stageSemanticId]", "S");
  params.set("filter[closedAt][$gte]", start);
  params.set("filter[closedAt][$lte]", end);
  if (currency) params.set("filter[currency]", currency);
  if (categoryId != null && categoryId !== "") params.set("filter[categoryId]", String(categoryId));
  params.set(
    "select",
    "id,title,amount,currency,closedAt,stageId,categoryId,assignedById",
  );
  params.set("sort", "closedAt");
  return fetchAllPages(`/v1/deals?${params}`, authHeader);
}

export async function fetchOpenDeals({ categoryId, authHeader }) {
  const params = new URLSearchParams();
  params.set("filter[stageSemanticId]", "P");
  if (categoryId != null && categoryId !== "") params.set("filter[categoryId]", String(categoryId));
  params.set(
    "select",
    "id,title,amount,currency,closedAt,stageId,categoryId,assignedById,createdAt",
  );
  return fetchAllPages(`/v1/deals?${params}`, authHeader);
}

export async function fetchCategories(authHeader) {
  const json = await bxFetch("/v1/deal-categories", { authHeader });
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchStages(categoryId, authHeader) {
  const entityId =
    !categoryId || String(categoryId) === "0"
      ? "DEAL_STAGE"
      : `DEAL_STAGE_${categoryId}`;
  const params = new URLSearchParams();
  params.set("filter[entityId]", entityId);
  const json = await bxFetch(`/v1/statuses?${params}`, { authHeader });
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchUsers(authHeader) {
  const params = new URLSearchParams();
  params.set("filter[active]", "true");
  params.set("select", "id,name,lastName");
  return fetchAllPages(`/v1/users?${params}`, authHeader);
}

export async function aggregateRevenueByManager({ start, end, currency, categoryId, authHeader }) {
  const filter = {
    stageSemanticId: "S",
    closedAt: { $gte: start, $lte: end },
  };
  if (currency) filter.currency = currency;
  if (categoryId != null && categoryId !== "") filter.categoryId = Number(categoryId) || categoryId;
  const json = await bxFetch("/v1/deals/aggregate", {
    method: "POST",
    authHeader,
    body: {
      aggregate: [{ field: "amount", function: "sum" }],
      filter,
      groupBy: "assignedById",
    },
  });
  return json.data || {};
}
