import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, Bot, CheckCircle2, Code2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import api from '../lib/api';

const highlights = [
  'AI tools for summaries, risk signals, and planning help',
  'Live workspace for tasks, notes, reports, and team updates',
  'GitHub-connected workflow with optional demo mode fallback',
];

export default function PublicHomePage() {
  const { user } = useAuth();
  const [status, setStatus] = useState({
    api: 'checking',
    oauth: 'checking',
  });

  useEffect(() => {
    let mounted = true;

    async function loadStatus() {
      const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';

      const [healthResult, authResult] = await Promise.allSettled([
        fetch(`${apiBase}/api/health`, { credentials: 'include' }),
        api.getAuthStatus(),
      ]);

      if (!mounted) return;

      const apiReady =
        healthResult.status === 'fulfilled' &&
        healthResult.value &&
        healthResult.value.ok;

      const oauthReady =
        authResult.status === 'fulfilled' &&
        Boolean(authResult.value?.githubOAuthConfigured);

      setStatus({
        api: apiReady ? 'online' : 'offline',
        oauth: oauthReady ? 'ready' : 'setup-needed',
      });
    }

    loadStatus();
    return () => {
      mounted = false;
    };
  }, []);

  const apiBadgeClass =
    status.api === 'online'
      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
      : status.api === 'offline'
        ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
        : 'border-slate-700 bg-slate-900/60 text-slate-300';

  const oauthBadgeClass =
    status.oauth === 'ready'
      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
      : status.oauth === 'setup-needed'
        ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
        : 'border-slate-700 bg-slate-900/60 text-slate-300';

  if (user) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(14,165,233,0.18),transparent_40%),radial-gradient(circle_at_80%_10%,rgba(251,191,36,0.14),transparent_35%),radial-gradient(circle_at_70%_80%,rgba(34,197,94,0.14),transparent_35%)]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-10 sm:px-8">
        <header className="flex items-center justify-between">
          <div className="inline-flex items-center gap-3 rounded-full border border-slate-800 bg-slate-900/70 px-4 py-2">
            <div className="rounded-full bg-cyan-500/20 p-2 text-cyan-300">
              <Bot size={16} aria-hidden="true" />
            </div>
            <span className="text-sm font-medium tracking-wide text-slate-200">AI Developer Assistant</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-xl border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              to="/login?demo=true"
              className="rounded-xl bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300"
            >
              Try Demo
            </Link>
          </div>
        </header>

        <main className="mt-16 grid items-center gap-14 lg:grid-cols-2">
          <section>
            <div className="mb-5 flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.12em]">
              <span className={`rounded-full border px-3 py-1 ${apiBadgeClass}`}>
                API: {status.api === 'checking' ? 'Checking' : status.api}
              </span>
              <span className={`rounded-full border px-3 py-1 ${oauthBadgeClass}`}>
                OAuth: {status.oauth === 'checking' ? 'Checking' : status.oauth}
              </span>
            </div>

            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-cyan-300">
              <Sparkles size={14} aria-hidden="true" />
              Public Beta
            </p>

            <h1 className="mt-6 text-balance text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Ship software faster with one workspace for AI, execution, and delivery.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
              Start in minutes. Connect GitHub or run in demo mode, then manage reports, tasks, notes, team collaboration, and AI guidance in one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-200"
              >
                Continue with GitHub
                <Code2 size={16} aria-hidden="true" />
              </Link>
              <Link
                to="/login?demo=true"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-500"
              >
                Explore Demo
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-xl shadow-black/20 sm:p-8">
            <h2 className="text-xl font-semibold text-white">Everything users expect in one setup</h2>
            <ul className="mt-6 space-y-4">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-slate-200">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-sm text-slate-300">
              Quick start: click Sign in for GitHub OAuth or Explore Demo for instant access while services are initializing.
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
