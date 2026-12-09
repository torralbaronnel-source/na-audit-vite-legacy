import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, ChevronLeft, ChevronRight, ExternalLink, Search } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { listLgus } from '../services/api/betterGovApi';
import { coaLinks } from '../services/api/coaApi';
import { Card, EmptyState, ErrorState, FilterSelect, LoadingSkeleton, OpinionBadge, PageHeader, SourceReference, inputCls } from '../components/ui';
import { fmtNum, fmtPhpShort, titleCaseType } from '../lib/format';
import { cn } from '../lib/cn';

const PAGE_SIZE = 25;
const REGIONS = ['NCR', 'CAR', 'R01', 'R02', 'R03', 'R04A', 'R04B', 'R05', 'R06', 'R07', 'R08', 'NIR', 'R09', 'R10', 'R11', 'R12', 'R13', 'BARMM'];
const OPINIONS = ['Unmodified', 'Qualified', 'Adverse', 'Disclaimer', 'Not Audited'];

export default function Agencies() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? '';
  const region = params.get('region') ?? '';
  const opinion = params.get('opinion') ?? '';
  const income = params.get('income') ?? '';
  const sort = params.get('sort') ?? 'assets';
  const order = params.get('order') ?? 'desc';
  const page = Math.max(1, Number(params.get('page') ?? '1'));
  const [draftQ, setDraftQ] = useState(q);

  useEffect(() => setDraftQ(q), [q]);

  function update(patch: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === '' || v == null) next.delete(k);
      else next.set(k, v);
    }
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  }

  const state = useApi(
    (s) =>
      listLgus({
        q: q || undefined,
        type: type || undefined,
        region: region || undefined,
        opinion: opinion || undefined,
        income_class: income || undefined,
        sort,
        order,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
        signal: s,
      }),
    [q, type, region, opinion, income, sort, order, page],
  );

  const total = state.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const showing = useMemo(
    () => (state.data ? `${Math.min(total, (page - 1) * PAGE_SIZE + 1)}–${Math.min(total, page * PAGE_SIZE)} of ${fmtNum(total)}` : ''),
    [state.data, page, total],
  );

  return (
    <div>
      <PageHeader
        eyebrow="Agency Directory"
        title="Agencies & LGUs"
        description="Browse the 1,934 provinces, cities and municipalities covered by COA Annual Financial Reports via the BetterGov API. National agencies and GOCCs are published by COA directly — Na-Audit links there instead of inventing profiles."
      >
        <a
          href={coaLinks.annualAuditReports}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy hover:border-brand hover:text-brand"
        >
          NGA / GOCC reports at COA <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </PageHeader>

      <Card className="mb-5">
        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
          <label className="block sm:col-span-2 lg:col-span-2">
            <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">Search name / province / PSGC</span>
            <span className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={draftQ}
                onChange={(e) => {
                  setDraftQ(e.target.value);
                  update({ q: e.target.value.trim() });
                }}
                placeholder="e.g. Quezon, Cebu, 1381300000"
                className={cn(inputCls, 'w-full pl-9')}
              />
            </span>
          </label>
          <FilterSelect
            label="Type"
            value={type}
            onChange={(v) => update({ type: v })}
            options={[
              { value: '', label: 'All types' },
              { value: 'province', label: 'Province' },
              { value: 'city', label: 'City' },
              { value: 'municipality', label: 'Municipality' },
            ]}
          />
          <FilterSelect
            label="Region"
            value={region}
            onChange={(v) => update({ region: v })}
            options={[{ value: '', label: 'All regions' }, ...REGIONS.map((r) => ({ value: r, label: r }))]}
          />
          <FilterSelect
            label="Latest opinion"
            value={opinion}
            onChange={(v) => update({ opinion: v })}
            options={[{ value: '', label: 'Any opinion' }, ...OPINIONS.map((o) => ({ value: o, label: o }))]}
          />
          <FilterSelect
            label="Income class"
            value={income}
            onChange={(v) => update({ income: v })}
            options={[
              { value: '', label: 'Any class' },
              ...['1st', '2nd', '3rd', '4th', '5th', '6th', 'Special'].map((c) => ({ value: c, label: `${c} class` })),
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 px-4 py-3">
          <ArrowDownWideNarrow className="h-4 w-4 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500">Sort by</span>
          {[
            ['assets', 'Assets'],
            ['revenue', 'Revenue'],
            ['pop', 'Population'],
            ['name', 'Name'],
            ['years', 'Years reported'],
          ].map(([v, l]) => (
            <button
              key={v}
              onClick={() => update({ sort: v })}
              className={cn(
                'rounded-full px-3 py-1 text-xs font-bold',
                sort === v ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
              )}
            >
              {l}
            </button>
          ))}
          <button
            onClick={() => update({ order: order === 'desc' ? 'asc' : 'desc' })}
            className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200"
          >
            Order: {order === 'desc' ? 'Highest first ↓' : 'Lowest first ↑'}
          </button>
        </div>
      </Card>

      {state.loading && <LoadingSkeleton rows={8} />}
      {state.error && !state.loading && <ErrorState message={state.error} onRetry={state.reload} />}
      {state.data && state.data.items.length === 0 && (
        <EmptyState
          title="No records found"
          message="No LGU matches these filters in the BetterGov directory. Try widening the search — Na-Audit does not fabricate agencies."
        />
      )}

      {state.data && state.data.items.length > 0 && (
        <>
          <p className="mb-3 text-xs text-slate-500">
            Showing <span className="font-bold text-navy">{showing}</span> · Latest fiscal year CY 2025 unless noted ·{' '}
            <SourceReference label="BetterGov directory" href="https://audits.bettergov.ph/docs" meta="COA AFR 2002–2025 · PSA PSGC Q2 2024" />
          </p>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {state.data.items.map((l) => (
              <Link
                key={l.slug}
                to={`/agencies/${l.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-brand/40 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display truncate text-[15px] font-bold text-navy group-hover:text-brand">
                      {l.name}
                      {l.province ? <span className="font-medium text-slate-500"> · {l.province}</span> : null}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {titleCaseType(l.type)} · {l.region} · {l.income_class ? `${l.income_class} class` : 'Class n/a'}
                      {l.years_reported ? ` · ${fmtNum(l.years_reported)} yrs reported` : ''}
                    </p>
                  </div>
                  <OpinionBadge opinion={l.latest_opinion} />
                </div>
                <dl className="tnum mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-slate-50 px-2 py-2">
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Assets</dt>
                    <dd className="mt-0.5 text-sm font-bold text-navy">{fmtPhpShort(l.latest_assets_php)}</dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2 py-2">
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Revenue</dt>
                    <dd className="mt-0.5 text-sm font-bold text-navy">{fmtPhpShort(l.latest_revenue_php)}</dd>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2 py-2">
                    <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">Findings</dt>
                    <dd className="mt-0.5 text-sm font-bold text-navy">{l.latest_findings_count ?? '—'}</dd>
                  </div>
                </dl>
              </Link>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <p className="text-xs text-slate-500">Page {page} of {fmtNum(totalPages)}</p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => update({ page: String(page - 1) })}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => update({ page: String(page + 1) })}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-navy disabled:opacity-40"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
