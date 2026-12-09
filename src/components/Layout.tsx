import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  FileText,
  GitBranch,
  Info,
  LayoutDashboard,
  ListChecks,
  Menu,
  Scale,
  SearchCheck,
  X,
} from 'lucide-react';
import { cn } from '../lib/cn';
import { pingApi } from '../services/api/betterGovApi';

const NAV = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/agencies', label: 'Agencies & LGUs', icon: Building2 },
  { to: '/reports', label: 'Audit Reports', icon: BookOpen },
  { to: '/findings', label: 'Audit Findings', icon: SearchCheck },
  { to: '/recommendations', label: 'Recommendation Tracker', icon: ListChecks },
  { to: '/timeline', label: 'Accountability Timeline', icon: GitBranch },
  { to: '/financial-statements', label: 'Financial Statements', icon: BarChart3 },
  { to: '/sources', label: 'Sources & Methodology', icon: FileText },
  { to: '/about', label: 'About Na-Audit', icon: Info },
];

export function ApiStatusIndicator() {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    pingApi(ctrl.signal).then(setOk).catch(() => setOk(false));
    return () => ctrl.abort();
  }, []);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600">
      <span
        className={cn(
          'h-2 w-2 rounded-full',
          ok === null ? 'bg-amber-400' : ok ? 'bg-emerald-500' : 'bg-red-500',
        )}
      />
      {ok === null ? 'Checking BetterGov API…' : ok ? 'BetterGov API live' : 'BetterGov API unreachable — see Sources'}
    </span>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <Link to="/" onClick={onNavigate} className="flex items-center gap-3 px-5 pt-6 pb-5">
        <img
          src="/logo.svg"
          alt="Na-Audit logo — magnifying-glass mascot seal with Philippine sun"
          className="h-11 w-11 shrink-0 rounded-full ring-1 ring-white/25"
        />
        <span>
          <span className="font-display block text-lg font-extrabold leading-none text-white">
            Na<span className="text-gold">-</span>Audit
          </span>
          <span className="mt-1 block text-[10px] font-semibold tracking-wide text-slate-400">
            “Na-audit na. Naaksyunan na ba?”
          </span>
        </span>
      </Link>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4" aria-label="Primary">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-white/10 text-white ring-1 ring-white/10'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white',
              )
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mx-4 mb-5 rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="flex items-center gap-1.5 text-xs font-bold text-white">
          <Scale className="h-3.5 w-3.5 text-gold" /> Independent portal
        </p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
          Na-Audit is not COA and does not conduct official audits. Every record links to its original
          government source.
        </p>
      </div>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    document.title = 'Na-Audit — Na-audit na. Naaksyunan na ba?';
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-navy-900/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-navy shadow-xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-[1400px] items-center gap-3 px-4 py-3 sm:px-6">
            <button
              onClick={() => setOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link to="/" className="flex items-center gap-2 lg:hidden">
              <img src="/logo.svg" alt="Na-Audit logo" className="h-9 w-9 rounded-full ring-1 ring-slate-200" />
              <span className="font-display text-base font-extrabold text-navy">
                Na<span className="text-gold">-</span>Audit
              </span>
            </Link>
            <p className="hidden items-center gap-2 text-xs text-slate-500 lg:flex">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Frontend-only · No database · Every record traces to COA via BetterGov.ph
            </p>
            <div className="ml-auto">
              <ApiStatusIndicator />
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8">
          <Outlet />
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-md">
                <div className="flex items-center gap-2.5">
                  <img src="/logo.svg" alt="Na-Audit logo" className="h-10 w-10 rounded-full ring-1 ring-slate-200" />
                  <p className="font-display text-base font-extrabold text-navy">
                    Na<span className="text-gold">-</span>Audit
                  </p>
                </div>
                <p className="mt-1 text-xs font-semibold italic text-slate-600">“Na-audit na. Naaksyunan na ba?”</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Follow the Findings. Track the Actions. Measure Accountability. An independent civic-tech
                  interface over publicly available Commission on Audit (COA) reports, served browser-side
                  through the BetterGov.ph API. Na-Audit is not an official COA system.
                </p>
              </div>
              <div className="flex gap-10 text-xs">
                <div>
                  <p className="font-bold uppercase tracking-wider text-slate-400">Official sources</p>
                  <ul className="mt-2 space-y-1.5 text-slate-600">
                    <li><a className="hover:text-brand hover:underline" href="https://www.coa.gov.ph/" target="_blank" rel="noreferrer">Commission on Audit</a></li>
                    <li><a className="hover:text-brand hover:underline" href="https://www.coa.gov.ph/reports/annual-audit-reports/" target="_blank" rel="noreferrer">COA Annual Audit Reports</a></li>
                    <li><a className="hover:text-brand hover:underline" href="https://audits.bettergov.ph/docs" target="_blank" rel="noreferrer">BetterGov API docs</a></li>
                    <li><a className="hover:text-brand hover:underline" href="https://www.dbm.gov.ph/" target="_blank" rel="noreferrer">DBM</a></li>
                    <li><a className="hover:text-brand hover:underline" href="https://www.foi.gov.ph/" target="_blank" rel="noreferrer">FOI Philippines</a></li>
                  </ul>
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider text-slate-400">Platform</p>
                  <ul className="mt-2 space-y-1.5 text-slate-600">
                    <li><Link className="hover:text-brand hover:underline" to="/sources">Sources &amp; Methodology</Link></li>
                    <li><Link className="hover:text-brand hover:underline" to="/about">About &amp; limitations</Link></li>
                    <li><Link className="hover:text-brand hover:underline" to="/findings">Findings registry</Link></li>
                  </ul>
                </div>
              </div>
            </div>
            <p className="mt-6 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
              Data: COA Annual Financial Reports (CY 2002–2025) via BetterGov.ph API · Opinions &amp; itemised
              findings CY 2017–2025 · Financial figures in exact Philippine pesos. Mistakes are possible in
              any republication — always verify against the original COA volume.
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function ChartShell({ children }: { children: ReactNode }) {
  return <div className="h-[320px] w-full px-2 py-3">{children}</div>;
}
