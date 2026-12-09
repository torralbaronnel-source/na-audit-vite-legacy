import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { getLgu } from '../services/api/betterGovApi';
import AgencyPicker from '../components/AgencyPicker';
import { findRecurrences, flattenFindings, RECOMMENDATION_NOTE } from '../services/adapters/auditAdapter';
import type { LguSummary } from '../types';
import { Card, CardHeader, EmptyState, ErrorState, LoadingSkeleton, PageHeader, StatusBadge } from '../components/ui';
import { fmtNum, fmtPhp } from '../lib/format';

export default function Recommendations() {
  const [agency, setAgency] = useState<LguSummary | null>(null);
  const slug = agency?.slug ?? '';
  const dossier = useApi((s) => getLgu(slug, undefined, s), [slug]);

  const findings = useMemo(() => (dossier.data ? flattenFindings(dossier.data) : []), [dossier.data]);
  const recurrences = useMemo(() => findRecurrences(findings), [findings]);
  const yearsWithFindings = useMemo(() => new Set(findings.map((f) => f.fy)).size, [findings]);

  return (
    <div>
      <PageHeader
        eyebrow="Recommendation Tracker"
        title="Recommendation Tracker"
        description="COA recommendations are the heart of accountability — “Na-audit na. Naaksyunan na ba?” This tracker shows, per finding, what is documented and what is not. It never upgrades an agency-reported claim into “COA-validated”."
      />

      <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-amber-900"><Info className="h-4 w-4" /> An honest data limit you should know</p>
        <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-amber-800/90">{RECOMMENDATION_NOTE} Missing data is never treated as non-compliance, and never as compliance.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge label="Implementation: Not Available in API" tone="amber" />
          <StatusBadge label="Evidence: Source Document Only" />
        </div>
      </div>

      <Card className="mb-5">
        <CardHeader title="Pick an agency" sub="Load its dossier to group findings into candidate recurring items across years." />
        <div className="max-w-xl p-5">
          <AgencyPicker value={agency} onChange={setAgency} />
          <p className="mt-2 text-xs text-slate-400">
            Try <button className="font-bold text-brand hover:underline" onClick={() => setAgency({ slug: 'province-cebu', name: 'Cebu', type: 'province', province: null, region: 'R07', latest_year: 2025, latest_assets_php: null, latest_revenue_php: null, latest_opinion: 'Qualified', latest_findings_count: 4, years_reported: 22, income_class: '1st', population_ref: 3400522 })}>Province of Cebu</button>.
          </p>
        </div>
      </Card>

      {agency && dossier.loading && <LoadingSkeleton rows={6} />}
      {agency && dossier.error && <ErrorState message={dossier.error} onRetry={dossier.reload} />}

      {agency && dossier.data && (
        <div className="fade-up space-y-5">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Findings loaded</p>
              <p className="tnum mt-2 font-display text-[26px] font-extrabold text-navy">{fmtNum(findings.length)}</p>
              <p className="mt-1 text-xs text-slate-500">CY 2017–2025 itemised observations</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Years with findings</p>
              <p className="tnum mt-2 font-display text-[26px] font-extrabold text-navy">{fmtNum(yearsWithFindings)}</p>
              <p className="mt-1 text-xs text-slate-500">Distinct fiscal years represented</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Candidate recurring items</p>
              <p className="tnum mt-2 font-display text-[26px] font-extrabold text-navy">{fmtNum(recurrences.length)}</p>
              <p className="mt-1 text-xs text-slate-500">Same category in 2+ years — unverified grouping</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">With documented status</p>
              <p className="mt-2 font-display text-[26px] font-extrabold text-amber-600">0 — not published</p>
              <p className="mt-1 text-xs text-slate-500">No implementation status in the API; not a claim of failure</p>
            </div>
          </div>

          {recurrences.length === 0 ? (
            <EmptyState
              title="No candidate recurring categories"
              message="For this agency, no finding category repeats across fiscal years in the loaded dossier — or findings are too sparse to group. Open the Findings Registry to inspect each year directly."
            />
          ) : (
            recurrences.map((g) => (
              <Card key={`${g.slug}-${g.category}`}>
                <CardHeader
                  title={`${g.category} — candidate recurring item`}
                  sub={`${g.agencyName} · appears in CY ${g.years.join(', ')} · client-side category match, unverified`}
                  right={<StatusBadge label="Unverified match" tone="amber" />}
                />
                <div className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {g.years.map((y) => (
                      <span key={y} className="rounded-md bg-navy px-2 py-0.5 text-[11px] font-bold text-white">CY {y}</span>
                    ))}
                    {g.totalAmount != null && (
                      <span className="tnum ml-auto text-sm font-bold text-navy">Combined stated amounts: {fmtPhp(g.totalAmount)}</span>
                    )}
                  </div>
                  <ul className="mt-4 space-y-3">
                    {g.findings.map((f) => (
                      <li key={f.id} className="rounded-xl bg-slate-50 p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-500">CY {f.fy}</span>
                          {f.amount != null && <span className="tnum text-sm font-bold text-navy">{fmtPhp(f.amount)}</span>}
                          <Link to={`/findings/${f.id}`} className="ml-auto text-xs font-bold text-brand hover:underline">Open finding →</Link>
                        </div>
                        <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-600">{f.text}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          <StatusBadge label="Implementation: Not Available in API" tone="amber" />
                          <StatusBadge label="Evidence: Source Document Only" />
                        </div>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    Grouping is by agency + finding category only. COA may have treated these as distinct observations;
                    Na-Audit does not merge them into a single recommendation and does not infer follow-up action.
                    Check the original COA volumes for recommendation text and any documented corrective action.
                  </p>
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {!agency && (
        <EmptyState
          title="No agency loaded"
          message="Load an agency above to see its candidate recurring finding categories and the two-axis status (implementation vs evidence) for each item."
        />
      )}
    </div>
  );
}
