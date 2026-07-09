import { Activity, AlertTriangle, GitPullRequest, TrendingUp, Zap } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { CardSkeleton, ListSkeleton } from '../components/Skeleton';
import { useDashboardStats, useActivity, useInsights } from '../hooks/useFetch';

function StatCard({ title, value, subtitle, icon: Icon, color = 'cyan' }) {
  const colors = {
    cyan: 'text-cyan-400',
    emerald: 'text-emerald-400',
    amber: 'text-amber-400',
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-slate-950/30">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        {Icon && <Icon size={18} className={colors[color]} aria-hidden="true" />}
      </div>
      <p className="mt-2 text-2xl font-semibold text-white sm:text-3xl">{value}</p>
      <p className={`mt-1 text-sm ${colors[color]}`}>{subtitle}</p>
    </div>
  );
}

function InsightCard({ insight }) {
  const severityColors = {
    high: 'border-rose-500/30 bg-rose-500/5 text-rose-300',
    medium: 'border-amber-500/30 bg-amber-500/5 text-amber-300',
    low: 'border-cyan-500/30 bg-cyan-500/5 text-cyan-300',
  };

  return (
    <div className={`rounded-xl border p-3 ${severityColors[insight.severity] || severityColors.low}`}>
      <div className="flex items-center gap-2">
        <AlertTriangle size={14} aria-hidden="true" />
        <p className="text-sm font-medium">{insight.title}</p>
        <span className="ml-auto rounded-full px-2 py-0.5 text-xs capitalize opacity-70">{insight.severity}</span>
      </div>
      <p className="mt-1 text-xs opacity-80">{insight.description}</p>
    </div>
  );
}

export default function DashboardPage() {
  const { data: statsData, loading: statsLoading } = useDashboardStats();
  const { data: activityData, loading: activityLoading } = useActivity();
  const { data: insightsData, loading: insightsLoading } = useInsights();

  const stats = statsData?.data;
  const activities = activityData?.data || [];
  const insights = insightsData?.data || [];

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Key metrics">
          {statsLoading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            <>
              <StatCard
                title="Repository health"
                value={`${stats?.repositoryHealth || 92}%`}
                subtitle="+8% since last sprint"
                icon={TrendingUp}
                color="emerald"
              />
              <StatCard
                title="AI insights"
                value={stats?.aiInsights || 0}
                subtitle="Risks detected this week"
                icon={Zap}
              />
              <StatCard
                title="PR velocity"
                value={stats?.prVelocity || '3.2x'}
                subtitle="Faster review loops"
                icon={GitPullRequest}
                color="amber"
              />
              <StatCard
                title="Active tasks"
                value={stats?.activeTasks || 0}
                subtitle={`${stats?.reportCount || 0} reports saved`}
                icon={Activity}
              />
            </>
          )}
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
          <div className="rounded-3xl border border-slate-800 bg-linear-to-br from-slate-900 via-slate-900 to-cyan-950/40 p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-cyan-400">Live productivity pulse</p>
                <h2 className="mt-1 text-lg font-semibold text-white sm:text-xl">Your team is shipping faster than last week</h2>
              </div>
              <div className="inline-flex w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
                All systems go
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Weekly focus</p>
                <p className="mt-2 text-2xl font-semibold text-white">{stats?.weeklyFocus || 74}% on high-impact work</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <p className="text-sm text-slate-400">Risk posture</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {stats?.riskPosture || 'Low'} / {stats?.warnings || 0} warnings
                </p>
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-3 text-sm text-cyan-400">AI Insights</p>
              {insightsLoading ? (
                <ListSkeleton count={2} />
              ) : (
                <div className="space-y-2">
                  {insights.slice(0, 3).map((insight) => (
                    <InsightCard key={insight.id} insight={insight} />
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
            <p className="text-sm text-cyan-400">Recent activity</p>
            <div className="mt-4 space-y-3">
              {activityLoading ? (
                <ListSkeleton count={3} />
              ) : activities.length === 0 ? (
                <p className="text-sm text-slate-500">No recent activity</p>
              ) : (
                activities.slice(0, 5).map((item, i) => (
                  <div key={item._id || item.id || i} className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                    <p className="text-sm font-medium text-white">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-400">{item.detail}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>
    </ErrorBoundary>
  );
}
