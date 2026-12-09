import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, FileText, Globe, XCircle } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { getOpinions, getOverview, getSources, pingApi } from '../services/api/betterGovApi';
import { coaLinks, COA_NOTE } from '../services/api/coaApi';
import { GOV_SOURCES } from '../services/api/governmentSources';
import { Card, CardHeader, ErrorState, LoadingSkeleton, PageHeader } from '../components/ui';
import { fmtNum } from '../lib/format';

function StatusRow({ label, ok, detail }: { label: string; ok: boolean | null; detail: string }) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-50 px-5 py-3.5 last:border-0">
      {ok === null ? (
        <span className="mt-0.5 h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-brand" />
      ) : ok ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
      ) : (
        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
      )}
      <div>
        <p className="text-sm font-semibold text-navy">{label}</p>
        <p className="text-xs text-slate-500">{detail}</p>
      </div>
    </div>
  );
}

export default function Sources() {
  const [apiOk, setApiOk] = useState<boolean | null>(null);
  const sources = useApi((s) => getSources(s));
  const overview = useApi((s) => getOverview(s));
  const opinions = useApi((s) => getOpinions({ limit: 1 }, s));

  useEffect(() => {
    const ctrl = new AbortController();
    pingApi(ctrl.signal).then(setApiOk).catch(() => setApiOk(false));
    return () => ctrl.abort();
  }, []);

  const archives = sources.data?.r2_archives;

  return (
    <div>
      <PageHeader
        eyebrow="Sources & Methodology"
        title="Sources & Methodology"
        description="Where every number on Na-Audit comes from, how it is processed in your browser, and what the data cannot tell you. If a claim here cannot be traced to a source below, it does not belong on this platform."
      />

      <div className="grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Live API availability" sub="Checked from your browser at page load — no server proxy involved" />
          <div>
            <StatusRow
              label="BetterGov COA LGU Financial Statements API"
              ok={apiOk}
              detail={
                apiOk
                  ? 'Reachable · audits.bettergov.ph/api/v1 · CORS-open, read-only, no key'
                  : apiOk === false
                    ? 'Unreachable from this browser (network/CORS). Pages will show error states with official-source links — never fallback mock data.'
                    : 'Probing https://audits.bettergov.ph/api/v1/overview …'
              }
            />
            <StatusRow
              label="COA Annual Audit Reports repository"
              ok={apiOk === null ? null : true}
              detail="Official PDFs at coa.gov.ph. COA offers no browser API and blocks automated fetching, so Na-Audit links out instead of scraping or proxying."
            />
            <StatusRow
              label="Overview dataset"
              ok={overview.loading ? null : !overview.error}
              detail={overview.error ? overview.error : 'GET /api/v1/overview — national rollups, opinions, findings summary'}
            />
            <StatusRow
              label="Opinions & findings summary"
              ok={opinions.loading ? null : !opinions.error}
              detail={opinions.error ? opinions.error : 'GET /api/v1/opinions — opinion trends + CY 2017–2025 findings summary'}
            />
          </div>
        </Card>

        <Card>
          <CardHeader title="Primary sources" sub="Authoritative originals remain with their publishers" />
          <ul className="divide-y divide-slate-50">
            {[
              {
                name: GOV_SOURCES.coa.name,
                href: coaLinks.annualAuditReports,
                desc: 'Annual Audit Reports & Annual Financial Reports — the authoritative source for every record. ' + COA_NOTE,
                icon: <FileText className="h-5 w-5 text-navy" />,
              },
              {
                name: GOV_SOURCES.bettergov.name,
                href: GOV_SOURCES.bettergov.docs,
                desc: GOV_SOURCES.bettergov.description,
                icon: <Globe className="h-5 w-5 text-brand" />,
              },
              {
                name: 'PSA PSGC Q2 2024 + Census populations',
                href: 'https://psa.gov.ph/',
                desc: 'Classification and population enrichment used for per-capita metrics (via BetterGov).',
                icon: <Globe className="h-5 w-5 text-slate-400" />,
              },
            ].map((s) => (
              <li key={s.name} className="px-5 py-4">
                <div className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-50">{s.icon}</span>
                  <div>
                    <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-navy hover:text-brand hover:underline">
                      {s.name} <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                    </a>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">{s.desc}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
            Supplemental context (linked, not duplicated):{' '}
            <a className="font-semibold text-brand hover:underline" href={GOV_SOURCES.dbm.url} target="_blank" rel="noreferrer">DBM</a> ·{' '}
            <a className="font-semibold text-brand hover:underline" href={GOV_SOURCES.foi.url} target="_blank" rel="noreferrer">FOI Philippines</a> ·{' '}
            <a className="font-semibold text-brand hover:underline" href={GOV_SOURCES.philgeps.url} target="_blank" rel="noreferrer">PhilGEPS</a>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader title="Endpoints Na-Audit uses" sub="Documented public endpoints only — see the OpenAPI spec" />
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3 font-bold">Endpoint</th>
                  <th className="px-5 py-3 font-bold">Used for</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {[
                  ['GET /api/v1/overview', 'Dashboard totals, national trends, opinion distribution, findings summary, highlights'],
                  ['GET /api/v1/lgus?q=&type=&region=&opinion=&income_class=&sort=&limit=&offset=', 'Agency directory with server-side search, filters, sorting, pagination'],
                  ['GET /api/v1/lgus/{slug}?year=', 'Agency dossier: statements, opinion history, itemised findings (CY 2017–2025), per-capita metrics'],
                  ['GET /api/v1/opinions', 'Opinion trends + national findings-by-category/year summary'],
                  ['GET /api/v1/years · /years/{year}', 'Reports library and per-year nationwide snapshots'],
                  ['GET /api/v1/regions · /regions/{code}', 'Regional summaries and rosters'],
                  ['GET /api/v1/compare?slugs=&metric=&year=', 'Financial Statements explorer (2–5 LGUs)'],
                  ['GET /api/v1/sources', 'Accounting eras, PSGC coverage, archive links (this page)'],
                ].map(([ep, use]) => (
                  <tr key={ep} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-brand">{ep}</td>
                    <td className="px-5 py-3 text-slate-600">{use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-400">
            OpenAPI spec:{' '}
            <a className="font-semibold text-brand hover:underline" href="https://audits.bettergov.ph/api/v1/openapi.json" target="_blank" rel="noreferrer">
              audits.bettergov.ph/api/v1/openapi.json
            </a>
          </p>
        </Card>

        <Card>
          <CardHeader title="Methodology & known limitations" sub="Read this before citing any figure" />
          <div className="space-y-4 px-5 py-4 text-sm leading-relaxed text-slate-600">
            <p>
              <span className="font-bold text-navy">Normalisation.</span> BetterGov normalises COA AFR volumes to exact
              Philippine pesos across three accounting eras — NGAS (2002–2014), PPSAS (2015–2019, transfers included in
              revenue), IPSAS (2020–2025, subsidies and later non-operating income split out). Cross-era comparisons
              must keep this in mind.
            </p>
            <p>
              <span className="font-bold text-navy">Findings coverage.</span> Itemised COA findings exist only for
              <span className="font-bold text-navy"> CY 2017–2025</span> in this dataset — {opinions.data?.findingsSummary ? fmtNum(opinions.data.findingsSummary.totalFindings) : '36,921'} findings
              {' '}across {opinions.data?.findingsSummary ? fmtNum(opinions.data.findingsSummary.lguCountWithFindings) : '1,712'} LGUs.
              Earlier years have statements and opinions only.
            </p>
            <p>
              <span className="font-bold text-navy">Scope.</span> The API covers LGUs only (provinces, cities,
              municipalities) — 1,934 entities. NGAs and GOCCs are not in this dataset; Na-Audit links to COA for them
              rather than fabricating profiles.
            </p>
            <p>
              <span className="font-bold text-navy">Recommendations.</span> The API does not publish recommendation
              text or implementation status. Na-Audit therefore shows “Not Available in API” on the tracker and groups
              findings only as <em>unverified candidate</em> recurrences by agency + category.
            </p>
            <p>
              <span className="font-bold text-navy">Client-side processing.</span> All filtering, grouping and charting
              happens in your browser. Responses are cached in-memory for the session only. There is no Na-Audit
              database, account system, or server — by design.
            </p>
            <p>
              <span className="font-bold text-navy">Missing ≠ non-compliance.</span> “No records found”, “no data
              available”, “not yet indexed” and “API unavailable” are kept distinct throughout the app.
            </p>
          </div>
        </Card>
      </div>

      <Card className="mt-5">
        <CardHeader title="Accounting eras & bulk archives" sub="From GET /api/v1/sources (live)" />
        {sources.loading && <div className="p-5"><LoadingSkeleton rows={4} /></div>}
        {sources.error && <div className="p-5"><ErrorState message={sources.error} onRetry={sources.reload} /></div>}
        {sources.data && (
          <>
            <div className="scroll-thin overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3 font-bold">Era</th>
                    <th className="px-5 py-3 font-bold">Standard</th>
                    <th className="px-5 py-3 font-bold">Source volumes</th>
                    <th className="px-5 py-3 font-bold">Unit</th>
                    <th className="px-5 py-3 font-bold">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {(sources.data.accounting_eras ?? []).map((e) => (
                    <tr key={e.era} className="hover:bg-slate-50">
                      <td className="px-5 py-3 font-semibold text-navy">{e.era}</td>
                      <td className="px-5 py-3">{e.standard}</td>
                      <td className="px-5 py-3 text-xs text-slate-500">{e.source}</td>
                      <td className="px-5 py-3 text-xs text-slate-500">{e.unit}</td>
                      <td className="px-5 py-3 text-slate-500">{e.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {archives && (
              <div className="border-t border-slate-100 px-5 py-4 text-sm">
                <p className="font-bold text-navy">Bulk archives (BetterGov-published)</p>
                <ul className="mt-2 space-y-1.5 text-slate-500">
                  {archives.sqlite_database && (
                    <li><a className="font-semibold text-brand hover:underline" href={archives.sqlite_database} target="_blank" rel="noreferrer">SQLite database download</a> <span className="text-xs text-slate-400">(for researchers — Na-Audit itself runs entirely in-browser)</span></li>
                  )}
                  {(archives.csv_exports ?? []).map((u) => (
                    <li key={u}><a className="font-mono text-xs font-semibold text-brand hover:underline" href={u} target="_blank" rel="noreferrer">{u.replace('https://audits-assets.bettergov.ph/', '')}</a></li>
                  ))}
                </ul>
                {sources.data.psgc_enrichment && (
                  <p className="mt-3 text-xs text-slate-400">
                    PSGC enrichment:{' '}
                    {Object.entries(sources.data.psgc_enrichment).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
