export function fmtNum(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return new Intl.NumberFormat('en-PH').format(n);
}

/** Full PHP amount, e.g. ₱9,331,819,356.66 */
export function fmtPhp(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  return (
    '₱' +
    new Intl.NumberFormat('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)
  );
}

/** Compact PHP for charts/cards, e.g. ₱1.24T, ₱495.68B, ₱3.5M */
export function fmtPhpShort(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return '—';
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e12) return `${sign}₱${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}₱${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}₱${(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}₱${(abs / 1e3).toFixed(1)}K`;
  return `${sign}₱${abs.toFixed(0)}`;
}

/** Axis ticks in billions of pesos. */
export function fmtAxisB(n: number): string {
  if (Math.abs(n) >= 1000) return `₱${(n / 1000).toFixed(1)}T`;
  return `₱${n.toFixed(0)}B`;
}

export function fmtPct(n: number | null | undefined, digits = 1): string {
  if (n == null || Number.isNaN(n)) return '—';
  return `${n.toFixed(digits)}%`;
}

export function titleCaseType(t: string): string {
  return t === 'municipality' ? 'Municipality' : t.charAt(0).toUpperCase() + t.slice(1);
}

export const OPINION_STYLES: Record<string, string> = {
  Unmodified: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Qualified: 'bg-amber-50 text-amber-700 ring-amber-600/25',
  Adverse: 'bg-red-50 text-red-700 ring-red-600/20',
  Disclaimer: 'bg-red-50 text-red-700 ring-red-600/20',
  'Not Audited': 'bg-slate-100 text-slate-600 ring-slate-500/20',
};

export function opinionBadge(o: string | null | undefined): string {
  return OPINION_STYLES[o ?? ''] ?? 'bg-slate-100 text-slate-600 ring-slate-500/20';
}
