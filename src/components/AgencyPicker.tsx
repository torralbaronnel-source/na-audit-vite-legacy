import { useEffect, useRef, useState } from 'react';
import { Building2, Search } from 'lucide-react';
import { listLgus } from '../services/api/betterGovApi';
import type { LguSummary } from '../types';
import { titleCaseType } from '../lib/format';
import { cn } from '../lib/cn';

/** Typeahead agency/LGU picker backed by the BetterGov directory endpoint. */
export default function AgencyPicker({
  value,
  onChange,
  label = 'Agency / LGU',
  placeholder = 'Search a province, city or municipality…',
}: {
  value: LguSummary | null;
  onChange: (lgu: LguSummary | null) => void;
  label?: string;
  placeholder?: string;
}) {
  const [query, setQuery] = useState(value ? `${value.name}${value.province ? `, ${value.province}` : ''}` : '');
  const [results, setResults] = useState<LguSummary[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!value) setQuery('');
  }, [value]);

  function handleInput(v: string) {
    setQuery(v);
    if (value) onChange(null);
    if (timer.current) window.clearTimeout(timer.current);
    if (v.trim().length < 2) {
      setResults([]);
      return;
    }
    timer.current = window.setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoading(true);
      try {
        const r = await listLgus({ q: v.trim(), limit: 10, signal: ctrl.signal });
        setResults(r.items);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);
  }

  return (
    <div className="relative">
      <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400" htmlFor="agency-picker">
        {label}
      </label>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id="agency-picker"
          value={query}
          onChange={(e) => handleInput(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/20"
          autoComplete="off"
        />
        {loading && <span className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin rounded-full border-2 border-slate-200 border-t-brand" />}
      </div>
      {open && results.length > 0 && (
        <ul className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg">
          {results.map((r) => (
            <li key={r.slug}>
              <button
                type="button"
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-left hover:bg-slate-50"
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(r);
                  setQuery(`${r.name}${r.province ? `, ${r.province}` : ''}`);
                  setOpen(false);
                }}
              >
                <Building2 className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-navy">
                    {r.name}
                    {r.province ? <span className="font-normal text-slate-500"> · {r.province}</span> : null}
                  </span>
                  <span className="block text-xs text-slate-400">
                    {titleCaseType(r.type)} · {r.region} · {r.latest_findings_count ?? 0} findings (latest year)
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {value && (
        <p className={cn('mt-1.5 text-xs text-slate-500')}>
          Loaded: <span className="font-semibold text-navy">{value.name}</span> ({value.slug})
        </p>
      )}
    </div>
  );
}
