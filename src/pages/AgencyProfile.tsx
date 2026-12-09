import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ExternalLink, FileText } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { getLgu } from '../services/api/betterGovApi';
import { coaLinks } from '../services/api/coaApi';
import { agencyDisplayName, flattenFindings } from '../services/adapters/auditAdapter';
import { Card, CardHeader, EmptyState, ErrorState, LoadingSkeleton, OpinionBadge, SourceReference, StatCard, FilterSelect } from '../components/ui';
import { ChartShell } from '../components/Layout';
import { fmtAxisB, fmtNum, fmtPct, fmtPhp, fmtPhpShort, titleCaseType } from '../lib/format';
import { GOV_SOURCES } from '../services/api/governmentSources';

export default function AgencyProfile() {
  const { slug = '' } = useParams();
  const [year, setYear] = useState<string>('');
  const state = useApi((s) => getLgu(slug, year ? Number(year) : undefined, s), [slug, year]);
  const env = state.data;
  const d = env?.data;

  const findings = useMemo(() => (env ? flattenFindings(env) : []), [env]);
  const yearsAvail = env?.meta.years_available ?? [];

  if (state.loading) {
    return (
      <div>
        <LoadingSkeleton rows={8} />
      </div>
    );
  }
  if (state.error || !env || !d) {
    return <ErrorState message={state.error ?? 'Agency dossier not found.'} onRetry={state.reload} />;
  }

  const p = d.profile;
  const rs = d.reconstructed_statement;
  const name = agencyDisplayName(p);
  const timeline = (d.timeline_financials ?? []).map((t) => ({
    year: t.fy,
    assetsB: (t.assets ?? 0) / 1e9,
    revenueB: (t.revenue ?? 0) / 1e9,
  }));
  const opinionSeries = (d.audit_opinions ?? []).map((o) => ({
    year: o.fy,
    opinion: o.opinion,
    findings: o.findings?.length ?? 0,
  }));

  return (
    <div className="fade-up">
      <nav className="mb-4 text-xs text-slate-400" aria-label="Breadcrumb">
        <Link to="/agencies" className="hover:text-brand">Agencies &amp; LGUs</Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-600">{name}</span>
      </nav>

      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">
            {titleCaseType(p.type)} · {p.region} · {p.islandGroup ?? ''}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-navy sm:text-3xl">{name}</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            PSGC {p.psgc ?? 'n/a'}
            {p.cityClass ? ` · ${p.cityClass}` : ''}
            {p.incomeClass ? ` · ${p.incomeClass} income class` : ''}
            {p.pop2024 ? ` · Population (2024 ref) ${fmtNum(p.pop2024)}` : ''}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {rs?.audit_opinion && <OpinionBadge opinion={rs.audit_opinion.opinion} />}
            {rs?.accounting_standard && (
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                {rs.accounting_standard} · CY {rs.fiscal_year}
              </span>
            )}
            <a
              href={env.meta.url ?? `https://audits.bettergov.ph/lgu/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-brand hover:underline"
            >
              BetterGov dossier <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
        <div className="w-44">
          <FilterSelect
            label="Inspect fiscal year"
            value={year}
            onChange={setYear}
            options={[
              { value: '', label: `Latest (${env.meta.inspected_year ?? '—'})` },
              ...yearsAvail.map((y) => ({ value: String(y), label: `CY ${y}` })),
            ]}
          />
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total assets" value={fmtPhpShort(rs?.statement_of_financial_position?.assets_php)} sub={fmtPhp(rs?.statement_of_financial_position?.assets_php)} accent="#1d4ed8" />
        <StatCard label="Total liabilities" value={fmtPhpShort(rs?.statement_of_financial_position?.liabilities_php)} sub={fmtPhp(rs?.statement_of_financial_position?.liabilities_php)} accent="#dc2626" />
        <StatCard label="Revenue" value={fmtPhpShort(rs?.statement_of_financial_performance?.revenue_php)} sub={fmtPhp(rs?.statement_of_financial_performance?.revenue_php)} accent="#15803d" />
        <StatCard
          label="Surplus / (deficit)"
          value={fmtPhpShort(rs?.statement_of_financial_performance?.surplus_deficit_php)}
          sub={fmtPhp(rs?.statement_of_financial_performance?.surplus_deficit_php)}
          accent="#d97706"
        />
        <StatCard label="Government equity" value={fmtPhpShort(rs?.statement_of_financial_position?.equity_php)} sub={fmtPhp(rs?.statement_of_financial_position?.equity_php)} />
        <StatCard label="Cash, ending" value={fmtPhpShort(rs?.statement_of_cash_flows?.cash_ending_php)} sub={fmtPhp(rs?.statement_of_cash_flows?.cash_ending_php)} />
        <StatCard label="Assets per capita" value={fmtPhpShort(d.per_capita_metrics?.assets_per_capita_php)} sub={d.per_capita_metrics?.assets_per_capita_php ? fmtPhp(d.per_capita_metrics.assets_per_capita_php) : 'Population reference not published'} />
        <StatCard label="Debt-to-assets" value={fmtPct(d.per_capita_metrics?.debt_to_assets_pct, 2)} sub="Liabilities ÷ assets, inspected year" accent="#7c3aed" />
      </div>

      <div className="mb-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Financial history" sub="Assets vs revenue by fiscal year · Source: COA AFR via BetterGov" />
          <ChartShell>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeline} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={fmtAxisB} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={64} />
                <Tooltip formatter={(v: any) => fmtPhpShort(v * 1e9)} labelFormatter={(y) => `CY ${y}`} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="assetsB" name="Assets" stroke="#1d4ed8" strokeWidth={2} fill="#1d4ed8" fillOpacity={0.12} />
                <Area type="monotone" dataKey="revenueB" name="Revenue" stroke="#d4a843" strokeWidth={2} fill="#d4a843" fillOpacity={0.08} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartShell>
        </Card>

        <Card>
          <CardHeader title="Audit opinions & findings count" sub="Per fiscal year with a published opinion · findings itemised from CY 2017" />
          {opinionSeries.length ? (
            <ChartShell>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={opinionSeries} margin={{ top: 8, right: 12, bottom: 0, left: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v: any, name: any) => (name === 'Findings' ? `${fmtNum(v)} itemised findings` : v)} labelFormatter={(y) => `CY ${y}`} />
                  <Bar dataKey="findings" name="Findings" fill="#172554" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartShell>
          ) : (
            <div className="p-5"><EmptyState title="No opinion history published" message="The API returned no audit opinion years for this LGU." /></div>
          )}
        </Card>
      </div>

      <Card className="mb-5">
        <CardHeader
          title={`Audit findings — ${name}`}
          sub={`${findings.length} itemised findings · CY 2017–2025 · COA’s own wording, amounts and page numbers`}
          right={<Link to={`/findings?slug=${slug}`} className="text-sm font-bold text-brand hover:underline">Open in Findings Registry →</Link>}
        />
        {findings.length === 0 ? (
          <div className="p-5">
            <EmptyState
              title="No itemised findings in the API"
              message="This does not mean the audit was clean — it means no findings are itemised for this LGU in the BetterGov dataset. Check the original COA volume."
            />
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {findings.slice(0, 12).map((f) => (
              <li key={f.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-navy px-2 py-0.5 text-[11px] font-bold text-white">CY {f.fy}</span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{f.category}</span>
                  <OpinionBadge opinion={f.opinion} />
                  {f.amount != null && <span className="tnum ml-auto text-sm font-bold text-navy">{fmtPhp(f.amount)}</span>}
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{f.text}</p>
                <p className="mt-1.5 text-xs text-slate-400">
                  {f.sourceFile ? `${f.sourceFile}` : 'COA volume'}
                  {f.page ? ` · p. ${f.page}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
        {findings.length > 12 && (
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            + {findings.length - 12} more in the{' '}
            <Link to={`/findings?slug=${slug}`} className="font-bold text-brand hover:underline">Findings Registry</Link>.
          </p>
        )}
      </Card>

      <Card className="mb-5">
        <CardHeader title="Audit opinion history" sub="Every published opinion year for this agency" />
        <div className="scroll-thin overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 font-bold">Fiscal year</th>
                <th className="px-5 py-3 font-bold">Opinion</th>
                <th className="px-5 py-3 font-bold">Findings</th>
                <th className="px-5 py-3 font-bold">Source document</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {(d.audit_opinions ?? []).map((o) => (
                <tr key={o.fy} className="hover:bg-slate-50">
                  <td className="tnum px-5 py-3 font-semibold text-navy">CY {o.fy}</td>
                  <td className="px-5 py-3"><OpinionBadge opinion={o.opinion} /></td>
                  <td className="tnum px-5 py-3 text-slate-600">{o.findings?.length ?? 0}</td>
                  <td className="px-5 py-3 text-xs text-slate-500">
                    <FileText className="mr-1 inline h-3.5 w-3.5 text-slate-400" />
                    {o.sourceFile ?? '—'}{o.sourcePage ? ` · p. ${o.sourcePage}` : ''}
                  </td>
                </tr>
              ))}
              {(d.audit_opinions ?? []).length === 0 && (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-sm text-slate-400">No opinion years published by the API for this LGU.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm leading-relaxed text-amber-900">
        <p className="font-bold">How to verify this profile</p>
        <p className="mt-1 text-amber-800/90">
          Figures above come from COA Annual Financial Reports as normalised by BetterGov.ph
          {env.meta.source_file ? ` (inspected volume: ${env.meta.source_file}${env.meta.source_page ? `, p. ${env.meta.source_page}` : ''})` : ''}.
          The authoritative originals are COA’s published volumes — browse them in the{' '}
          <a className="font-bold underline" href={coaLinks.annualAuditReports} target="_blank" rel="noreferrer">COA Annual Audit Reports repository</a>{' '}
          or the <a className="font-bold underline" href={GOV_SOURCES.bettergov.url} target="_blank" rel="noreferrer">BetterGov dossier</a>.
        </p>
        <div className="mt-3">
          <SourceReference label="BetterGov API dossier" href={env.meta.url} meta={`slug ${slug}`} />
        </div>
      </div>
    </div>
  );
}
