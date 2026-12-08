// ============================================================
// utils/format.ts - Small formatting helpers used across pages.
// ============================================================

// Format a number as Bangladeshi Taka, e.g. ৳ 1,200
export function formatTaka(amount: number): string {
  return `৳ ${amount.toLocaleString('en-IN')}`;
}

// Format an ISO date string as a readable date, e.g. 29 Nov 2026
export function formatDate(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

// Today's date as YYYY-MM-DD (matches the backend's date format)
export function todayString(): string {
  return new Date().toISOString().slice(0, 10);
}
