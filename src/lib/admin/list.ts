import { methodKeys, statusKeys, statuses, type Method, type Status } from "@/lib/shipments";
import type { ListInput } from "@/server/shipments/schemas";

export const sorts = {
  newest: "Newest first",
  oldest: "Oldest first",
  eta: "Arriving soonest",
  updated: "Last changed",
} satisfies Record<ListInput["sort"], string>;

/** "late" isn't a status, but staff look for it in the same way. */
export type Filter = Status | "late";
export const filters: Record<Filter, string> = { late: "Late", ...statuses };

/** What the shipment list shows. It is in the page's address, so it can be shared. */
export type View = {
  q: string;
  filter?: Filter;
  method?: Method;
  sort: ListInput["sort"];
  page: number;
};

const pick = <Key extends string>(value: string | undefined, keys: readonly Key[]) =>
  keys.find((key) => key === value);

/** Reads the address, and skips what makes no sense. */
export function readView(params: Record<string, string | string[] | undefined>): View {
  const text = (name: string) => [params[name]].flat()[0]?.trim();
  const page = Number(text("page"));
  return {
    q: text("q")?.slice(0, 100) ?? "",
    filter: pick(text("status"), ["late", ...statusKeys]),
    method: pick(text("service"), methodKeys),
    sort: pick(text("sort"), Object.keys(sorts) as View["sort"][]) ?? "newest",
    page: Number.isInteger(page) && page > 1 && page <= 100_000 ? page : 1,
  };
}

/** The list's address with a part of it changed. That always starts at the first page. */
export function viewHref(view: View, change: Partial<View> = {}) {
  const { q, filter, method, sort, page } = { ...view, page: 1, ...change };
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (filter) params.set("status", filter);
  if (method) params.set("service", method);
  if (sort !== "newest") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  return params.size > 0 ? `/admin?${params}` : "/admin";
}

export const toQuery = ({ q, filter, method, sort, page }: View): ListInput => ({
  q: q || undefined,
  ...(filter === "late" ? { late: true } : { status: filter }),
  method,
  sort,
  page,
  limit: 20,
});
