import { Trash2 } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { ListSkeleton } from '../components/Skeleton';
import { useReports } from '../hooks/useFetch';
import { useToast } from '../context/useToast';
import api from '../lib/api';

const typeLabels = {
  code_analysis: 'Code Analysis',
  code_review: 'Code Review',
  documentation: 'Documentation',
  pr_summary: 'PR Summary',
};

const statusColors = {
  saved: 'border-cyan-500/20 bg-cyan-500/10 text-cyan-300',
  ready: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-300',
  draft: 'border-slate-500/20 bg-slate-500/10 text-slate-300',
  queued: 'border-amber-500/20 bg-amber-500/10 text-amber-300',
};

export default function ReportsPage() {
  const { data, loading, refetch } = useReports();
  const { addToast } = useToast();
  const reports = data?.data || [];

  const handleDelete = async (id) => {
    try {
      await api.deleteReport(id);
      addToast('Report deleted', 'success');
      refetch();
    } catch {
      addToast('Failed to delete report', 'error');
    }
  };

  return (
    <ErrorBoundary>
      <div className="space-y-4">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <p className="text-sm text-cyan-400">Saved AI reports</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Everything generated for your team is here</h2>
        </div>

        {loading ? (
          <ListSkeleton count={3} />
        ) : reports.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-700 p-12 text-center">
            <p className="text-slate-400">No reports yet. Use AI Tools to generate your first report.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {reports.map((report) => (
              <div key={report._id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{typeLabels[report.type] || report.type}</p>
                    <h3 className="mt-1 text-lg font-semibold text-white">{report.title}</h3>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-xs ${statusColors[report.status] || statusColors.saved}`}>
                    {report.status}
                  </span>
                </div>
                <p className="mt-3 line-clamp-3 text-sm text-slate-400">{report.content?.slice(0, 200)}...</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs text-slate-500">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    onClick={() => handleDelete(report._id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                    aria-label={`Delete ${report.title}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
