export type PublicSearchParams = Record<string, string | string[] | undefined>;
export type PublicBrowsePath = "/" | "/explore";

export function parsePublicFilters(params: PublicSearchParams) {
  const one = (key: string) => typeof params[key] === "string" ? params[key] : "";
  const rawPage = Number(one("page") || 1);
  return {
    query: one("q").trim().slice(0, 100).replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim(),
    type: ["project_based", "one_time"].includes(one("tab")) ? one("tab") : "",
    currency: ["USD", "INR"].includes(one("currency")) ? one("currency") : "",
    page: Number.isFinite(rawPage) ? Math.min(10000, Math.max(1, Math.trunc(rawPage))) : 1,
  };
}

export function publicBrowseHref(filters: ReturnType<typeof parsePublicFilters>, page = 1, basePath: PublicBrowsePath = "/") {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  if (filters.type) params.set("tab", filters.type);
  if (filters.currency) params.set("currency", filters.currency);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return `${basePath}${query ? `?${query}` : ""}#opportunities`;
}
