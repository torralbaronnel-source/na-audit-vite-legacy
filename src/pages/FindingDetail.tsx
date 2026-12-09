import { Link, useParams } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { useApi } from '../hooks/useApi';
import { getLgu } from '../services/api/betterGovApi';
import { coaLinks } from '../services/api/coaApi';
import { flattenFindings, RECOMMENDATION_NOTE } from '../services/adapters/auditAdapter';
import { Card, CardHeader, ErrorState, LoadingSkeleton, OpinionBadge, PageHeader, SourceReference, StatusBadge } from '../components/ui';
import { fmtPhp } from '../lib/format';

export default function FindingDetail() {
  const { id = '' } = useParams();
  // id format: slug-fy-index — slug may contain hyphens, so split from the right.
  const parts = id.split('-');
  const index = parts[parts.length - 1];
  const fyStr = parts[parts.length - 2];
  const slug = parts.slice(0, -2).join('-');

  const state = useApi((s) => getLgu(slug, undefined, s), [slug]);
  const env = state.data;
  const findings = env ? flattenFindings(env) : [];
  const finding = findings.find((f) => f.fy === Number(fyStr) && f.id.endsWith(`-${index}`));

  if (state.loading) return <LoadingSkeleton rows={6} />;
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload} />;

  if (!finding) {
    return (
      <div>
        <PageHeader eyebrow="Finding" title="Finding not found in dossier" description={`No finding matching ref “${id}” was returned by the API for ${slug}. It may belong to a year without itemised findings.`} />
        <Link to={`/findings?slug=${slug}`} className="font-bold text-brand hover:underline">← Back to findings for this agency</Link>
      </div>
    );
  }

  const related = findings.filter((f) => f.category === finding.category && f.fy !== finding.fy);

  return (
    <div className="fade-up">
      <nav className="mb-4 text-xs text-slate-400">
        <Link to="/findings" className="hover:text-brand">Findings</Link>
        <span className="mx-1.5">/</span>
        <Link to={`/agencies/${slug}`} className="hover:text-brand">{finding.agencyName}</Link>
        <span className="mx-1.5">/</span>
        <span className="font-semibold text-slate-600">CY {finding.fy} · {finding.category}</span>
      </nav>

      <PageHeader
        eyebrow={`Finding ref ${finding.id}`}
        title={`${finding.agencyName} — CY ${finding.fy}`}
        description="Original COA wording below. Na-Audit adds no characterisation of its own."
      />

      <div className="flex flex-wrap items-center gap-2">
        <OpinionBadge opinion={finding.opinion} />
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{finding.category}</span>
        {finding.amount != null && (
          <span className="tnum rounded-md bg-navy px-2.5 py-0.5 text-sm font-bold text-white">{fmtPhp(finding.amount)}</span>
        )}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="COA observation (original text)" sub="As published in the COA opinion section, via BetterGov" />
          <p className="px-5 py-5 text-[15px] leading-relaxed text-slate-700">{finding.text}</p>
          <div className="space-y-1.5 border-t border-slate-100 px-5 py-4">
            <SourceReference label={finding.sourceFile ?? 'COA Annual Financial Report volume'} meta={finding.page ? `p. ${finding.page}` : undefined} href={coaLinks.annualAuditReports} />
            <p className="text-xs text-slate-400">
              Amount involved is shown only where COA explicitly stated it ({finding.amount != null ? fmtPhp(finding.amount) : 'no amount stated in source for this finding'}).
            </p>
          </div>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader title="Recommendation status" sub="Two independent axes — never merged" />
            <div className="space-y-3 px-5 py-4 text-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Implementation status</p>
                <div className="mt-1"><StatusBadge label="Not Available in API" tone="amber" /></div>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Evidence status</p>
                <div className="mt-1"><StatusBadge label="Source Document Only" /></div>
              </div>
              <p className="text-xs leading-relaxed text-slate-500">{RECOMMENDATION_NOTE}</p>
              <a href={coaLinks.annualAuditReports} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline">
                Read the original recommendation at COA <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </Card>

          <Card>
            <CardHeader title="Same category, other years" sub="Candidate recurrence — unverified, never auto-merged" />
            {related.length === 0 ? (
              <p className="px-5 py-4 text-sm text-slate-500">No other {finding.category} findings for this agency in the API.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {related.sort((a, b) => b.fy - a.fy).map((r) => (
                  <li key={r.id} className="px-5 py-3">
                    <Link to={`/findings/${r.id}`} className="text-sm font-semibold text-navy hover:text-brand">CY {r.fy}</Link>
                    <span className="tnum ml-2 text-sm font-bold text-slate-700">{r.amount != null ? fmtPhp(r.amount) : ''}</span>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{r.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
