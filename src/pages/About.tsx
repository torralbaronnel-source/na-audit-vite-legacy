import { Link } from 'react-router-dom';
import { Landmark, Scale, ShieldCheck, Zap } from 'lucide-react';
import { Card, CardHeader, PageHeader } from '../components/ui';
import { coaLinks } from '../services/api/coaApi';
import { GOV_SOURCES } from '../services/api/governmentSources';

export default function About() {
  return (
    <div className="fade-up max-w-4xl">
      <PageHeader
        eyebrow="About Na-Audit"
        title="Na-audit na. Naaksyunan na ba?"
        description="Na-Audit is an independent civic-tech portal that turns published Philippine audit reports into something citizens can actually search, read, and follow over time."
      />

      <div className="fade-up mb-6 flex items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <img
          src="/logo.svg"
          alt="Na-Audit logo — a smiling magnifying-glass mascot seal with the Philippine sun and a gold check mark"
          className="h-24 w-24 shrink-0 sm:h-32 sm:w-32"
        />
        <div>
          <p className="font-display text-lg font-extrabold text-navy">
            Na<span className="text-gold">-</span>Audit
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Our mascot is a magnifying glass in uniform — because accountability starts with looking closely.
            Sun and check for the Philippines and a verified finding. <span className="font-semibold italic">Na-audit na. Naaksyunan na ba?</span>
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        {[
          {
            icon: <Landmark className="h-5 w-5" />,
            t: 'Not an official body',
            d: 'Na-Audit is independent. It does not replace COA, conduct audits, or decide whether an agency complied. COA’s published volumes remain the only authoritative record.',
          },
          {
            icon: <ShieldCheck className="h-5 w-5" />,
            t: 'Every record has a source',
            d: 'Findings show COA’s own wording, stated amounts, source volumes and page numbers. Financial figures link to the BetterGov dataset built from COA volumes.',
          },
          {
            icon: <Zap className="h-5 w-5" />,
            t: 'Frontend-only, by design',
            d: 'No Na-Audit database, no accounts, no server. Your browser talks directly to the public BetterGov API; anything unavailable shows an honest error with an official-source link.',
          },
        ].map((c) => (
          <Card key={c.t} className="p-5">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy/5 text-navy">{c.icon}</span>
            <h2 className="mt-3 font-display text-[15px] font-bold text-navy">{c.t}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{c.d}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-5">
        <CardHeader title="What Na-Audit can — and cannot — tell you" sub="The two questions behind our name" />
        <div className="space-y-4 px-5 py-4 text-sm leading-relaxed text-slate-600">
          <p>
            <span className="font-bold text-navy">“Na-audit na?”</span> — Often, yes, and in public. COA publishes Annual
            Financial Reports for every LGU and Annual Audit Reports for national agencies. Na-Audit surfaces the LGU side
            of that record (opinions, financial statements, and itemised findings CY 2017–2025) in searchable form, and
            links to{' '}
            <a className="font-bold text-brand hover:underline" href={coaLinks.annualAuditReports} target="_blank" rel="noreferrer">COA’s repository</a>{' '}
            for everything else.
          </p>
          <p>
            <span className="font-bold text-navy">“Naaksyunan na ba?”</span> — That is the harder question, and Na-Audit
            refuses to fake an answer. The public API behind this portal does not publish recommendation implementation
            status, agency action plans, or COA validation letters. So the{' '}
            <Link to="/recommendations" className="font-bold text-brand hover:underline">Recommendation Tracker</Link>{' '}
            says “Not Available in API” where that is the truth, flags recurring finding categories as unverified
            candidates, and sends you to the original COA volume for the documented answer.
          </p>
          <p>
            <span className="font-bold text-navy">Fairness rules.</span> Missing data is never presented as
            non-compliance. An observation is never relabelled as corruption. An agency-reported improvement is never
            upgraded to “COA-validated” without COA documentation. Opinion badges use COA’s own terms — Unmodified,
            Qualified, Adverse, Disclaimer.
          </p>
        </div>
      </Card>

      <Card className="mt-5">
        <CardHeader title="How to use Na-Audit in 30 seconds" />
        <ol className="list-decimal space-y-2 px-5 py-4 pl-10 text-sm leading-relaxed text-slate-600">
          <li>Open the <Link to="/agencies" className="font-bold text-brand hover:underline">Agency Directory</Link> and search your province, city or municipality.</li>
          <li>Open its profile: opinion, financials, and every itemised finding by year.</li>
          <li>Read the finding in COA’s words — amount stated, source volume and page included.</li>
          <li>Follow the <Link to="/timeline" className="font-bold text-brand hover:underline">Timeline</Link> to see whether the same category recurs in later audit years.</li>
          <li>Verify anything important in the <a className="font-bold text-brand hover:underline" href={coaLinks.annualAuditReports} target="_blank" rel="noreferrer">original COA publication</a>.</li>
        </ol>
      </Card>

      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <Scale className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
        <p className="text-sm leading-relaxed text-slate-500">
          Na-Audit republishes no government documents and stores no records of its own. Data credit:{' '}
          <a className="font-semibold text-brand hover:underline" href={GOV_SOURCES.bettergov.docs} target="_blank" rel="noreferrer">BetterGov.ph API</a>{' '}
          over COA Annual Financial Reports (CY 2002–2025), enriched with PSA PSGC classifications. Full details on the{' '}
          <Link to="/sources" className="font-semibold text-brand hover:underline">Sources &amp; Methodology</Link> page.
        </p>
      </div>
    </div>
  );
}
