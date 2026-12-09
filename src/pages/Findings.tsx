import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApi } from '../hooks/useApi';
import { getLgu, getOpinions } from '../services/api/betterGovApi';
import AgencyPicker from '../components/AgencyPicker';
import { flattenFindings } from '../services/adapters/auditAdapter';
import type { LguSummary } from '../types';
import { Card, CardHeader, EmptyState, ErrorState, FilterSelect, LoadingSkeleton, OpinionBadge, PageHeader, SourceReference, inputCls } from '../components/ui';
import { ChartShell } from '../components/Layout';
import { fmtNum, fmtPhp } from '../lib/format';
import { cn } from '../lib/cn';

const CATEGORIES = [
  'PPE & Land',
  'Payables & Inter-Fund',
  'Receivables & Taxes',
  'Cash & Bank',
  'Financial Reporting & Other',
  'Inventories & Supplies',
  'Non-Submission of FS',
  'Advances & Liquidations',
  'Trust & Special Funds',
  'Procurement & Projects',
  'Disbursements & Docs',
];

export default function Findings() {
  const [searchParams] = useSearchParams();
  const initialSlug = searchParams.get('slug') ?? '';
  const [agency, setAgency] = useState<LguSummary | null>(
    initialSlug
      ? ({ slug: initialSlug, name: initialSlug, type: 'city', province: null, region: '', latest_year: 2025, latest_assets_php: null, latest_revenue_php: null, latest_opinion: null, latest_findings_count: null, years_reported: null, income_class: null, population_ref: null } as LguSummary)
      : null,
  );
  const [yearF, setYearF] = useState('');
  const [catF, setCatF] = useState('');
  const [minAmt, setMinAmt] = useState('');
  const [textQ, setTextQ] = useState('');

  const summary = useApi((s) => getOpinions({ limit: 1 }, s));
  const slug = agency?.slug ?? '';
  const dossier = useApi(
    (s) => getLgu(slug, undefined, s),
    [slug],
  );

  const allFindings = useMemo(() => (dossier.data ? flattenFindings(dossier.data) : []), [dossier.data]);
  const filtered = useMemo(() => {
    return allFindings.filter((f) => {
      if (yearF && f.fy !== Number(yearF)) return false;
      if (catF && f.category !== catF) return false;
      if (minAmt && (f.amount ?? 0) < Number(minAmt)) return false;
      if (textQ && !f.text.toLowerCase().includes(textQ.toLowerCase())) return false;
      return true;
    });
  }, [allFindings, yearF, catF, minAmt, textQ]);

  const yearsAvail = [...new Set(allFindings.map((f) => f.fy))].sort((a, b) => b - a);
  const fs = summary.data?.findingsSummary;

  return (
    <div>
      <PageHeader
        eyebrow="Findings Registry"
        title="Audit Findings"
        description="COA’s itemised observations in its own words — amounts, categories and source pages included. Pick an agency to load its full finding history (CY 2017–2025). Na-Audit never relabels an observation as “corruption” or “fraud”. "
      />

      <div className="mb-5 grid gap-5 xl:grid-cols-5">
        <Card className="xl:col-span-3">
          <CardHeader title="National findings picture" sub={fs ? `${fmtNum(fs.totalFindings)} findings · CY ${fs.yearsCovered[0]}–${fs.yearsCovered[fs.yearsCovered.length - 1]} · ${fmtNum(fs.lguCountWithFindings)} LGUs` : 'Loading national summary…'} />
          {summary.loading && <div className="p-5"><LoadingSkeleton rows={3} /></div>}
          {summary.error && <div className="p-5"><ErrorState message={summary.error} onRetry={summary.reload} /></div>}
          {fs && (
            <ChartShell>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={fs.byCategory} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="category" width={170} tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v: any) => fmtNum(v)} />
                  <Bar dataKey="count" name="Findings" fill="#1d4ed8" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartShell>
          )}
          {fs && (
            <div className="border-t border-slate-100 px-5 py-3">
              <SourceReference label="BetterGov opinions & findings summary" href="https://audits.bettergov.ph/docs" meta="CY 2017–2025 itemised findings" />
            </div>
          )}
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader title="Load an agency’s findings" sub="Search the live BetterGov directory, then we fetch its COA dossier in your browser." />
          <div className="space-y-4 p-5">
            <AgencyPicker value={agency} onChange={setAgency} />
            {!agency && (
              <p className="text-sm leading-relaxed text-slate-500">
                Tip: try <button className="font-bold text-brand hover:underline" onClick={() => setAgency({ slug: 'province-cebu', name: 'Cebu', type: 'province', province: null, region: 'R07', latest_year: 2025, latest_assets_php: null, latest_revenue_php: null, latest_opinion: 'Qualified', latest_findings_count: 4, years_reported: 22, income_class: '1st', population_ref: 3400522 })}>Province of Cebu</button>{' '}
                — it has itemised findings across 2017–2025.
              </p>
            )}
            {agency && dossier.loading && <LoadingSkeleton rows={4} />}
            {agency && dossier.error && <ErrorState message={dossier.error} onRetry={dossier.reload} />}
            {agency && dossier.data && (
              <div className="rounded-xl bg-slate-50 p-4 text-sm">
                <p className="font-bold text-navy">{dossier.data.data.profile.name}</p>
                <p className="tnum mt-1 text-slate-600">
                  {allFindings.length === 0
                    ? 'No itemised findings (CY 2017–2025) in the API for this agency.'
                    : `${allFindings.length} itemised findings · CY ${Math.min(...allFindings.map((f) => f.fy))}–${Math.max(...allFindings.map((f) => f.fy))}`}
                </p>
                <Link to={`/agencies/${agency.slug}`} className="mt-2 inline-block text-sm font-bold text-brand hover:underline">
                  View full agency profile →
                </Link>
              </div>
            )}
          </div>
        </Card>
      </div>

      {agency && dossier.data && (
        <Card>
          <CardHeader
            title={`Findings — ${dossier.data.data.profile.name}`}
            sub={`${filtered.length} of ${allFindings.length} findings shown`}
          />
          <div className="grid gap-3 border-b border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">Search text</span>
              <input value={textQ} onChange={(e) => setTextQ(e.target.value)} placeholder="Keyword in observation…" className={cn(inputCls, 'w-full')} />
            </label>
            <FilterSelect
              label="Fiscal year"
              value={yearF}
              onChange={setYearF}
              options={[{ value: '', label: 'All years' }, ...yearsAvail.map((y) => ({ value: String(y), label: `CY ${y}` }))]}
            />
            <FilterSelect
              label="Category"
              value={catF}
              onChange={setCatF}
              options={[{ value: '', label: 'All categories' }, ...CATEGORIES.map((c) => ({ value: c, label: c }))]}
            />
            <label className="block">
              <span className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-slate-400">Min. amount (₱)</span>
              <input value={minAmt} onChange={(e) => setMinAmt(e.target.value.replace(/[^0-9]/g, ''))} placeholder="e.g. 10000000" inputMode="numeric" className={cn(inputCls, 'tnum w-full')} />
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="p-5">
              <EmptyState title="No findings match these filters" message="No records found for this combination — that is different from “no data”. Widen the filters or pick another agency." />
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filtered.map((f) => (
                <li key={f.id} className="px-5 py-4 hover:bg-slate-50">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-navy px-2 py-0.5 text-[11px] font-bold text-white">CY {f.fy}</span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{f.category}</span>
                    <OpinionBadge opinion={f.opinion} />
                    {f.amount != null && <span className="tnum ml-auto text-sm font-bold text-navy">{fmtPhp(f.amount)}</span>}
                  </div>
                  <Link to={`/findings/${f.id}`} className="mt-2 block line-clamp-3 text-sm leading-relaxed text-slate-700 hover:text-brand">
                    {f.text}
                  </Link>
                  <p className="mt-1.5 text-xs text-slate-400">
                    {f.sourceFile ?? 'COA volume'}{f.page ? ` · p. ${f.page}` : ''} · Ref {f.id}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {!agency && (
        <EmptyState
          title="Pick an agency to load its findings"
          message="The BetterGov API publishes findings per agency dossier (there is no global findings endpoint). The national totals above come from its published summary; per-agency text, amounts and page numbers load live from the dossier."
        />
      )}
    </div>
  );
}
