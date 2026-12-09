import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { X } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { compareLgus, listLgus } from '../services/api/betterGovApi';
import AgencyPicker from '../components/AgencyPicker';
import type { LguSummary } from '../types';
import { Card, CardHeader, EmptyState, ErrorState, FilterSelect, LoadingSkeleton, OpinionBadge, PageHeader, SourceReference } from '../components/ui';
import { ChartShell } from '../components/Layout';
import { fmtAxisB, fmtNum, fmtPhp, fmtPhpShort } from '../lib/format';

const METRICS = [
  { value: 'assets', label: 'Total assets' },
  { value: 'revenue', label: 'Total revenue' },
  { value: 'expenses', label: 'Total expenses' },
  { value: 'equity', label: 'Government equity' },
  { value: 'surplus', label: 'Surplus / (deficit)' },
  { value: 'assets_per_capita', label: 'Assets per capita' },
  { value: 'revenue_per_capita', label: 'Revenue per capita' },
];
const COLORS = ['#1d4ed8', '#d4a843', '#15803d', '#7c3aed', '#dc2626'];
const YEARS = Array.from({ length: 24 }, (_, i) => 2025 - i);

export default function Financials() {
  const [picked, setPicked] = useState<LguSummary[]>([
    { slug: 'city-quezon-city', name: 'Quezon City', type: 'city', province: null, region: 'NCR', latest_year: 2025, latest_assets_php: null, latest_revenue_php: null, latest_opinion: 'Unmodified', latest_findings_count: 0, years_reported: 24, income_class: 'Special', population_ref: 3084270 },
    { slug: 'city-makati', name: 'Makati', type: 'city', province: null, region: 'NCR', latest_year: 2025, latest_assets_php: null, latest_revenue_php: null, latest_opinion: 'Unmodified', latest_findings_count: null, years_reported: 24, income_class: '1st', population_ref: 309770 },
  ]);
  const [metric, setMetric] = useState('assets');
  const [year, setYear] = useState('2025');
  const [pickerValue, setPickerValue] = useState<LguSummary | null>(null);

  const slugs = picked.map((p) => p.slug);
  const compare = useApi(
    (s) => (slugs.length >= 2 ? compareLgus(slugs, metric, Number(year), s) : Promise.reject(new Error('Pick at least two LGUs to compare.'))),
    [slugs.join(','), metric, year],
  );

  const series = useMemo(() => {
    const rows = compare.data?.series_by_year ?? [];
    return rows.map((r) => {
      const row: Record<string, number | string> = { year: r.year };
      for (const p of picked) row[p.slug] = (r[p.slug] as number) ?? null;
      return row;
    });
  }, [compare.data, picked]);

  function addPicked(lgu: LguSummary | null) {
    if (!lgu) return;
    setPicked((prev) => (prev.some((p) => p.slug === lgu.slug) || prev.length >= 5 ? prev : [...prev, lgu]));
    setPickerValue(null);
  }

  // Industry-standard leaderboard (largest by assets) via live directory endpoint.
  const leaders = useApi((s) => listLgus({ sort: 'assets', order: 'desc', limit: 8, signal: s }));

  return (
    <div>
      <PageHeader
        eyebrow="Financial Statements Explorer"
        title="Financial Statements"
        description="Public LGU financial data from COA Annual Financial Reports (CY 2002–2025) via BetterGov. Financial statement values are not audit findings — a large asset or a deficit is not, by itself, an irregularity."
      />

      <Card className="mb-5">
        <CardHeader title="Compare LGUs (2–5)" sub="Series and snapshots load live from the BetterGov /compare endpoint" />
        <div className="grid gap-4 p-5 lg:grid-cols-3">
          <div>
            <AgencyPicker value={pickerValue} onChange={addPicked} label="Add an LGU to compare" />
            <p className="mt-1 text-xs text-slate-400">Up to 5 LGUs · {picked.length} selected</p>
          </div>
          <FilterSelect label="Metric" value={metric} onChange={setMetric} options={METRICS} />
          <FilterSelect
            label="Reference year (snapshot)"
            value={year}
            onChange={setYear}
            options={YEARS.map((y) => ({ value: String(y), label: `CY ${y}` }))}
          />
        </div>
        <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-3">
          {picked.map((p, i) => (
            <span key={p.slug} className="inline-flex items-center gap-1.5 rounded-full pl-3 pr-1.5 py-1 text-xs font-bold" style={{ background: `${COLORS[i % COLORS.length]}14`, color: COLORS[i % COLORS.length] }}>
              <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
              {p.name}
              <button
                aria-label={`Remove ${p.name}`}
                onClick={() => setPicked(picked.filter((x) => x.slug !== p.slug))}
                className="rounded-full p-0.5 hover:bg-white/70"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      </Card>

      {picked.length < 2 ? (
        <EmptyState title="Pick at least two LGUs" message="The compare endpoint needs 2–5 agencies. Add one more above — comparisons use real published figures only." />
      ) : compare.loading ? (
        <LoadingSkeleton rows={6} />
      ) : compare.error ? (
        <ErrorState message={compare.error} onRetry={compare.reload} />
      ) : compare.data ? (
        <div className="fade-up space-y-5">
          <Card>
            <CardHeader
              title={`${METRICS.find((m) => m.value === metric)?.label} — CY 2002–2025`}
              sub="Exact pesos as normalised by BetterGov from COA volumes"
              right={<SourceReference label="BetterGov /compare" href="https://audits.bettergov.ph/docs" meta={`metric=${metric} · year=${year}`} />}
            />
            <ChartShell>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tickFormatter={(v: number) => (metric.includes('per_capita') ? `₱${Math.round(v).toLocaleString()}` : fmtAxisB(v / 1e9))}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    width={76}
                  />
                  <Tooltip
                    formatter={(v: any, name: any) => {
                      const p = picked.find((x) => x.slug === name);
                      return [fmtPhp(v), p?.name ?? name];
                    }}
                    labelFormatter={(y) => `CY ${y}`}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} formatter={(value: string) => picked.find((p) => p.slug === value)?.name ?? value} />
                  {picked.map((p, i) => (
                    <Line key={p.slug} type="monotone" dataKey={p.slug} name={p.slug} stroke={COLORS[i % COLORS.length]} strokeWidth={2.5} dot={false} connectNulls />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </ChartShell>
          </Card>

          <Card>
            <CardHeader title={`Snapshot — CY ${year}`} sub="Reference-year figures from the compare summaries" />
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3 font-bold">LGU</th>
                    <th className="px-5 py-3 font-bold">Assets</th>
                    <th className="px-5 py-3 font-bold">Revenue</th>
                    <th className="px-5 py-3 font-bold">Expenses</th>
                    <th className="px-5 py-3 font-bold">Surplus</th>
                    <th className="px-5 py-3 font-bold">Opinion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {compare.data.summaries.map((s) => (
                    <tr key={s.slug} className="hover:bg-slate-50">
                      <td className="px-5 py-3">
                        <Link to={`/agencies/${s.slug}`} className="font-semibold text-navy hover:text-brand">{s.name}</Link>
                        <span className="block text-xs text-slate-400">{s.region} · {s.income_class} class</span>
                      </td>
                      <td className="tnum px-5 py-3">{fmtPhpShort(s.assets_php)}</td>
                      <td className="tnum px-5 py-3">{fmtPhpShort(s.revenue_php)}</td>
                      <td className="tnum px-5 py-3">{fmtPhpShort(s.expenses_php)}</td>
                      <td className="tnum px-5 py-3">{fmtPhpShort(s.surplus_php)}</td>
                      <td className="px-5 py-3"><OpinionBadge opinion={s.latest_opinion} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : null}

      <Card className="mt-5">
        <CardHeader title="Largest LGUs by total assets" sub="Live directory ranking · latest published year" />
        {leaders.loading && <div className="p-5"><LoadingSkeleton rows={4} /></div>}
        {leaders.error && <div className="p-5"><ErrorState message={leaders.error} onRetry={leaders.reload} /></div>}
        {leaders.data && (
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3 font-bold"># · LGU</th>
                  <th className="px-5 py-3 font-bold">Assets</th>
                  <th className="px-5 py-3 font-bold">Revenue</th>
                  <th className="px-5 py-3 font-bold">Population ref</th>
                  <th className="px-5 py-3 font-bold">Opinion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {leaders.data.items.map((l, i) => (
                  <tr key={l.slug} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <span className="tnum mr-2 text-slate-400">{i + 1}</span>
                      <Link to={`/agencies/${l.slug}`} className="font-semibold text-navy hover:text-brand">{l.name}</Link>
                      <span className="block text-xs text-slate-400">{l.region} · {l.type}</span>
                    </td>
                    <td className="tnum px-5 py-3 font-semibold text-navy">{fmtPhpShort(l.latest_assets_php)}</td>
                    <td className="tnum px-5 py-3">{fmtPhpShort(l.latest_revenue_php)}</td>
                    <td className="tnum px-5 py-3">{fmtNum(l.population_ref)}</td>
                    <td className="px-5 py-3"><OpinionBadge opinion={l.latest_opinion} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
