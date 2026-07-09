import { useState, useEffect } from 'react';
import { Star, GitFork, AlertCircle, Lock, Globe, GitCommit, GitPullRequest, CircleDot } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { CardSkeleton, ListSkeleton } from '../components/Skeleton';
import { useRepos } from '../hooks/useFetch';
import api from '../lib/api';

function RepoCard({ repo, onSelect, selected }) {
  return (
    <button
      onClick={() => onSelect(repo)}
      className={`w-full rounded-2xl border p-5 text-left transition ${
        selected?.id === repo.id
          ? 'border-cyan-500/50 bg-cyan-500/5'
          : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            {repo.private ? <Lock size={14} className="text-amber-400" /> : <Globe size={14} className="text-emerald-400" />}
            <h3 className="font-semibold text-white">{repo.name}</h3>
          </div>
          <p className="mt-1 text-sm text-slate-400">{repo.description || 'No description'}</p>
        </div>
        {repo.language && (
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-300">{repo.language}</span>
        )}
      </div>
      <div className="mt-4 flex gap-4 text-sm text-slate-400">
        <span className="flex items-center gap-1"><Star size={14} /> {repo.stars}</span>
        <span className="flex items-center gap-1"><GitFork size={14} /> {repo.forks}</span>
        <span className="flex items-center gap-1"><AlertCircle size={14} /> {repo.openIssues}</span>
      </div>
    </button>
  );
}

function RepoDetails({ repo }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadDetails = async () => {
    if (!repo) return;
    setLoading(true);
    const [owner, name] = repo.fullName.split('/');
    try {
      const [commits, pulls, issues, stats] = await Promise.all([
        api.getCommits(owner, name),
        api.getPullRequests(owner, name),
        api.getIssues(owner, name),
        api.getRepoStats(owner, name),
      ]);
      setDetails({ commits: commits.data, pulls: pulls.data, issues: issues.data, stats: stats.data });
    } catch {
      setDetails(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (repo) loadDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo?.id]);

  if (!repo) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-700 text-slate-500">
        Select a repository to view details
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-lg font-semibold text-white">{repo.fullName}</h3>
        <p className="mt-1 text-sm text-slate-400">{repo.description}</p>
        {details?.stats && (
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {details.stats.languages && Object.entries(details.stats.languages).map(([lang, pct]) => (
              <div key={lang} className="rounded-xl bg-slate-950/70 p-3 text-center">
                <p className="text-lg font-semibold text-white">{pct}%</p>
                <p className="text-xs text-slate-400">{lang}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <ListSkeleton count={3} />
      ) : details ? (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center gap-2 text-sm text-cyan-400">
              <GitCommit size={16} /> Recent Commits
            </div>
            <div className="mt-3 space-y-2">
              {details.commits?.slice(0, 5).map((c) => (
                <div key={c.sha} className="text-sm">
                  <p className="truncate text-white">{c.message}</p>
                  <p className="text-xs text-slate-500">{c.author} · {c.sha}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center gap-2 text-sm text-cyan-400">
              <GitPullRequest size={16} /> Pull Requests
            </div>
            <div className="mt-3 space-y-2">
              {details.pulls?.slice(0, 5).map((pr) => (
                <div key={pr.id} className="text-sm">
                  <p className="truncate text-white">#{pr.id} {pr.title}</p>
                  <p className="text-xs text-slate-500">{pr.author} · {pr.state}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center gap-2 text-sm text-cyan-400">
              <CircleDot size={16} /> Issues
            </div>
            <div className="mt-3 space-y-2">
              {details.issues?.slice(0, 5).map((issue) => (
                <div key={issue.id} className="text-sm">
                  <p className="truncate text-white">#{issue.id} {issue.title}</p>
                  <p className="text-xs text-slate-500">{issue.author} · {issue.state}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function ReposPage() {
  const { data, loading } = useRepos();
  const [selected, setSelected] = useState(null);
  const repos = data?.data || [];

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <p className="text-sm text-cyan-400">GitHub Integration</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Your repositories</h2>
          {data?.mock && (
            <p className="mt-1 text-sm text-amber-400">Showing mock data — connect GitHub for live data</p>
          )}
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_1.2fr]">
          <div className="space-y-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
            ) : (
              repos.map((repo) => (
                <RepoCard key={repo.id} repo={repo} onSelect={setSelected} selected={selected} />
              ))
            )}
          </div>
          <RepoDetails repo={selected} />
        </div>
      </div>
    </ErrorBoundary>
  );
}
