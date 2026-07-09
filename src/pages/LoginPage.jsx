import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Code2, Loader2, Bot } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useToast } from '../context/useToast';
import api from '../lib/api';

export default function LoginPage() {
  const { user, loginDemo, loginGitHub } = useAuth();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubIdentifier, setGithubIdentifier] = useState('');
  const [githubOAuthConfigured, setGithubOAuthConfigured] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadAuthStatus() {
      try {
        const status = await api.getAuthStatus();
        if (mounted) setGithubOAuthConfigured(Boolean(status.githubOAuthConfigured));
      } catch {
        if (mounted) setGithubOAuthConfigured(null);
      }
    }

    loadAuthStatus();
    return () => {
      mounted = false;
    };
  }, []);

  if (user) return <Navigate to="/app" replace />;

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      const trimmed = githubIdentifier.trim();
      const payload = trimmed
        ? (Number.isInteger(Number(trimmed))
          ? { githubId: trimmed }
          : { githubUsername: trimmed })
        : undefined;

      await loginDemo(payload);
      addToast('Welcome to AI Developer Assistant!', 'success');
    } catch (err) {
      addToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGitHubLogin = async () => {
    setGithubLoading(true);
    try {
      const status = await api.getAuthStatus();
      const configured = Boolean(status.githubOAuthConfigured);
      setGithubOAuthConfigured(configured);

      if (!configured) {
        addToast('GitHub OAuth is not configured yet. Update backend/.env with real GitHub app credentials.', 'warning');
        return;
      }

      loginGitHub();
    } catch {
      addToast('Unable to verify OAuth pre-check. Continuing to GitHub sign-in.', 'warning');
      loginGitHub();
    } finally {
      setGithubLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-slate-100">
      <div className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 p-2.5 text-cyan-400">
            <Bot size={24} aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-400">AI Developer Assistant</p>
          </div>
        </div>

        <h1 className="mt-6 text-3xl font-semibold text-white">Sign in to your workspace</h1>
        <p className="mt-3 text-sm text-slate-400">
          Connect GitHub, review AI insights, and keep delivery moving.
        </p>

        <button
          onClick={handleGitHubLogin}
          disabled={loading || githubLoading}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-semibold text-slate-900 transition hover:bg-slate-200 disabled:opacity-50"
        >
          {githubLoading ? <Loader2 size={20} className="animate-spin" /> : <Code2 size={20} aria-hidden="true" />}
          {githubLoading ? 'Checking GitHub setup...' : 'Continue with GitHub'}
        </button>

        {githubOAuthConfigured === false && (
          <div className="mt-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            Real GitHub login is not configured. Set valid GitHub OAuth values in backend/.env.
          </div>
        )}

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-slate-900/80 px-3 text-slate-500">or</span>
          </div>
        </div>

        <button
          onClick={handleDemoLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-700 bg-slate-950/80 px-4 py-3 font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? <Loader2 size={20} className="animate-spin" /> : null}
          {loading ? 'Signing in...' : 'Try Demo Mode'}
        </button>

        <div className="mt-4">
          <label htmlFor="demo-github-id" className="text-xs text-slate-500">
            Optional: GitHub username or numeric ID for personalized demo profile
          </label>
          <input
            id="demo-github-id"
            value={githubIdentifier}
            onChange={(event) => setGithubIdentifier(event.target.value)}
            placeholder="octocat or 583231"
            className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-950/80 p-4 text-sm text-slate-400">
          Demo mode is active. The platform includes mock fallback data when integrations are unavailable.
        </div>
      </div>
    </div>
  );
}
