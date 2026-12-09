import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, ExternalLink } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { listYears } from '../services/api/betterGovApi';
import { coaLinks } from '../services/api/coaApi';
import { Card, EmptyState, ErrorState, FilterSelect, LoadingSkeleton, PageHeader, SourceReference } from '../components/ui';
import { fmtNum, fmtPhpShort } from '../lib/format';
import { cn } from '../lib/cn';

const ERA = (y: number) => (y <= 2014 ? 'NGAS' : y <= 2019 ? 'PPSAS' : 'IPSAS');

export default function Reports() {
  const state = useApi((s) => listYears(s));
  const [era, setEra] = useState('');
  const [query, setQuery] = useState('');

  const years = useMemo(() => {
    let rows = state.data ?? [];
    if (era) rows = rows.filter((y) => y.std === era);
    if (query.trim()) rows = rows.filter((y) => String(y.year).includes(query.trim()));
    return [...rows].sort((a, b) => b.year - a.year);
  }, [state.data, era, query]);

  return (
    <div>
      <PageHeader
        eyebrow="Reports Library"
        title="COA Annual Audit Reports"
        description="Each fiscal-year volume set behind Na-Audit’s data. COA’s published PDFs remain the authoritative originals — open them at COA, or inspect the normalised yearly snapshot here."
      >
        <a
          href={coaLinks.annualAuditReports}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900"
        >
          <BookOpen className="h-4 w-4" /> COA repository <ExternalLink className="h-3.5 w-3.5 opacity-70" />
        </a>
      </PageHeader>

      <div className="mb-5 flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">Search year</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. 2025"
            inputMode="numeric"
            className="w-40 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
          />
        </label>
        <div className="w-52">
          <FilterSelect
            label="Accounting standard"
            value={era}
            onChange={setEra}
            options={[
              { value: '', label: 'All eras (2002–2025)' },
              { value: 'NGAS', label: 'NGAS · 2002–2014' },
              { value: 'PPSAS', label: 'PPSAS · 2015–2019' },
              { value: 'IPSAS', label: 'IPSAS · 2020–2025' },
            ]}
          />
        </div>
        <p className="pb-2 text-xs text-slate-400">{years.length} fiscal-year report sets</p>
      </div>

      {state.loading && <LoadingSkeleton rows={8} />}
      {state.error && !state.loading && <ErrorState message={state.error} onRetry={state.reload} />}
      {state.data && years.length === 0 && (
        <EmptyState title="No report sets match" message="Try a different year or accounting era." />
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {years.map((y) => (
          <Card key={y.year} className="group p-5 transition hover:border-brand/40 hover:shadow-md">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-xl font-extrabold text-navy">CY {y.year}</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {y.std ?? ERA(y.year)} · LGU Annual Financial Report volumes
                </p>
              </div>
              <span
                className={cn(
                  'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                  y.year >= 2017 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500',
                )}
              >
                {y.year >= 2017 ? 'Itemised findings' : 'Financials only'}
              </span>
            </div>
            <dl className="tnum mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-slate-50 px-2 py-2">
                <dt className="text-[10px] font-bold uppercase text-slate-400">Submitted</dt>
                <dd className="text-sm font-bold text-navy">{fmtNum(y.all?.submittedCount)}</dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-2 py-2">
                <dt className="text-[10px] font-bold uppercase text-slate-400">of LGUs</dt>
                <dd className="text-sm font-bold text-navy">{fmtNum(y.all?.lguCount)}</dd>
              </div>
              <div className="rounded-lg bg-slate-50 px-2 py-2">
                <dt className="text-[10px] font-bold uppercase text-slate-400">Assets</dt>
                <dd className="text-sm font-bold text-navy">{fmtPhpShort(y.all?.assets)}</dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center justify-between">
              <SourceReference label="COA via BetterGov" href={coaLinks.annualAuditReports} meta={`CY ${y.year}`} />
              <Link
                to={`/reports/${y.year}`}
                className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
              >
                View year <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Card>
        ))}
      </div>

      <p className="mt-5 max-w-3xl text-xs leading-relaxed text-slate-400">
        Itemised COA findings in the BetterGov dataset begin CY 2017 (Volume II). Earlier years provide
        financial statements and opinions only — Na-Audit does not back-fill findings for 2002–2016.
        Direct PDF downloads are served by COA; this page links out rather than re-hosting government documents.
      </p>
    </div>
  );
}
