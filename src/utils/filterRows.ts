export function filterRows<T extends Record<string, unknown>>(
  rows: T[],
  fields: (keyof T)[],
  search: string,
  regionFilter: string,
  statusFilter: string
): T[] {
  const s = search.toLowerCase();
  return rows.filter((r) => {
    if (regionFilter && r.region !== regionFilter) return false;
    if (statusFilter && r.statut !== statusFilter) return false;
    if (!s) return true;
    return fields.some((f) => String(r[f] ?? '').toLowerCase().includes(s));
  });
}
