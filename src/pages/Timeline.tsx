import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { getLgu } from '../services/api/betterGovApi';
import AgencyPicker from '../components/AgencyPicker';
import { flattenFindings } from '../services/adapters/auditAdapter';
import type { LguSummary } from '../types';
import { Card, CardHeader, EmptyState, ErrorState, LoadingSkeleton, OpinionBadge, PageHeader, SourceReference } from '../components/ui';
import { fmtNum, fmtPhp } from '../lib/format';
import { cn } from '../lib/cn';

export default function Timeline() {
  const [agency, setAgency] = useState<LguSummary | null>(null);
  const slug = agency?.slug ?? '';
  const dossier = useApi((s) => getLgu(slug, undefined, s), [slug]);
  const d = dossier.data?.data;

  const findings = useMemo(() => (dossier.data ? flattenFindings(dossier.data) : []), [dossier.data]);
  const byYear = useMemo(() => {
    const m = new Map<number, typeof findings>();
    for (const f of findings) {
      const arr = m.get(f.fy) ?? [];
      arr.push(f);
      m.set(f.fy, arr);
    }
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, [findings]);

  const opinionByYear = useMemo(() => {
    const m = new Map<number, string>();
    for (const o of d?.audit_opinions ?? []) m.set(o.fy, o.opinion);
    return m;
  }, [d]);

  return (
    <div>
      <PageHeader
        eyebrow="Accountability Timeline"
        title="Accountability Timeline"
        description="One agency, year by year: published COA opinion, itemised findings, and amounts — exactly as documented. Recurring categories are flagged as unverified candidates, never merged findings."
      />

      <Card className="mb-5">
        <CardHeader title="Pick an agency" sub="Its opinion and findings history loads from the live COA/BetterGov dossier." />
        <div className="max-w-xl p-5">
          <AgencyPicker value={agency} onChange={setAgency} />
          <p className="mt-2 text-xs text-slate-400">
            Try <button className="font-bold text-brand hover:underline" onClick={() => setAgency({ slug: 'province-cebu', name: 'Cebu', type: 'province', province: null, region: 'R07', latest_year: 2025, latest_assets_php: null, latest_revenue_php: null, latest_opinion: 'Qualified', latest_findings_count: 4, years_reported: 22, income_class: '1st', population_ref: 3400522 })}>Province of Cebu</button>{' '}
            (Qualified opinions with findings in 2017–2019, 2022–2025).
          </p>
        </div>
      </Card>

      {agency && dossier.loading && <LoadingSkeleton rows={8} />}
      {agency && dossier.error && <ErrorState message={dossier.error} onRetry={dossier.reload} />}

      {agency && d && (
        <div className="fade-up">
          {byYear.length === 0 ? (
            <EmptyState
              title="No itemised findings to timeline"
              message="This agency has no itemised findings (CY 2017–2025) in the API. Its published opinions are shown below if available; absence of findings here is not proof of a clean audit."
            />
          ) : (
            <div className="relative ml-3 border-l-2 border-slate-200 pl-8">
              {byYear.map(([fy, fs]) => {
                const opinion = opinionByYear.get(fy);
                const totalAmt = fs.reduce((s, f) => s + (f.amount ?? 0), 0);
                const cats = [...new Set(fs.map((f) => f.category))];
                return (
                  <div key={fy} className="relative pb-8">
                    <span className="absolute -left-[43px] top-1 grid h-6 w-6 place-items-center rounded-full bg-navy text-[9px] font-bold text-white ring-4 ring-paper">
                      {String(fy).slice(2)}
                    </span>
                    <Card>
                      <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 px-5 py-3.5">
                        <h3 className="font-display text-base font-extrabold text-navy">CY {fy}</h3>
                        {opinion && <OpinionBadge opinion={opinion} />}
                        <span className="text-xs text-slate-400">
                          {fs.length} finding{fs.length === 1 ? '' : 's'} · {cats.join(', ')}
                        </span>
                        {totalAmt > 0 && <span className="tnum ml-auto text-sm font-bold text-navy">Stated amounts: {fmtPhp(totalAmt)}</span>}
                      </div>
                      <ul className="divide-y divide-slate-50">
                        {fs.map((f) => (
                          <li key={f.id} className="px-5 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={cn('rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600')}>{f.category}</span>
                              {f.amount != null && <span className="tnum text-sm font-bold text-slate-700">{fmtPhp(f.amount)}</span>}
                              <Link to={`/findings/${f.id}`} className="ml-auto text-xs font-bold text-brand hover:underline">Open →</Link>
                            </div>
                            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">{f.text}</p>
                            <p className="mt-1 text-xs text-slate-400">{f.sourceFile ?? ''}{f.page ? ` · p. ${f.page}` : ''}</p>
                          </li>
                        ))}
                      </ul>
                    </Card>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-2 rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm font-bold text-navy">Opinion history (all published years)</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {(d.audit_opinions ?? []).map((o) => (
                <span key={o.fy} className="inline-flex items-center gap-2 rounded-full bg-slate-50 py-1 pl-3 pr-1.5 text-xs">
                  <span className="font-bold text-slate-600">CY {o.fy}</span>
                  <OpinionBadge opinion={o.opinion} />
                  <span className="tnum px-1 text-slate-400">{fmtNum(o.findings?.length ?? 0)} findings</span>
                </span>
              ))}
              {(d.audit_opinions ?? []).length === 0 && <p className="text-sm text-slate-400">No opinion years published by the API for this agency.</p>}
            </div>
            <div className="mt-4">
              <SourceReference label="BetterGov dossier" href={dossier.data?.meta.url} meta={`agency ${slug} · COA volumes`} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Cross-year note: events shown are only those the API publishes (opinion + itemised finding per year).
              Agency responses, action plans and COA validation events are not in this dataset — see the original
              COA volumes and the <Link to="/recommendations" className="font-semibold text-brand hover:underline">Recommendation Tracker</Link> for what is and isn’t documented.
            </p>
          </div>
        </div>
      )}

      {!agency && (
        <EmptyState
          title="No agency loaded"
          message="Load an agency above to see its year-by-year accountability timeline."
        />
      )}
    </div>
  );
}
