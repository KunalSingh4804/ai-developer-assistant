import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { ListSkeleton } from '../components/Skeleton';
import { useTasks } from '../hooks/useFetch';
import { useToast } from '../context/useToast';
import api from '../lib/api';

const statusColumns = [
  { id: 'todo', label: 'To Do', color: 'border-slate-600' },
  { id: 'in_progress', label: 'In Progress', color: 'border-cyan-500/50' },
  { id: 'done', label: 'Done', color: 'border-emerald-500/50' },
];

const priorityColors = {
  high: 'text-rose-400',
  medium: 'text-amber-400',
  low: 'text-slate-400',
};

export default function TasksPage() {
  const { data, loading, refetch } = useTasks();
  const { addToast } = useToast();
  const [newTitle, setNewTitle] = useState('');
  const tasks = data?.data || [];

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      await api.createTask({ title: newTitle, priority: 'medium' });
      setNewTitle('');
      refetch();
      addToast('Task created', 'success');
    } catch {
      addToast('Failed to create task', 'error');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateTask(id, { status });
      refetch();
    } catch {
      addToast('Failed to update task', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteTask(id);
      refetch();
      addToast('Task deleted', 'success');
    } catch {
      addToast('Failed to delete task', 'error');
    }
  };

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <p className="text-sm text-cyan-400">Task Dashboard</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Track your work</h2>
        </div>

        <form onSubmit={handleCreate} className="flex gap-3">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
            aria-label="New task title"
          />
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 font-semibold text-white hover:bg-cyan-500"
          >
            <Plus size={18} /> Add
          </button>
        </form>

        {loading ? (
          <ListSkeleton count={3} />
        ) : (
          <div className="grid gap-4 md:grid-cols-3">
            {statusColumns.map((col) => (
              <div key={col.id} className={`rounded-2xl border-t-2 ${col.color} border border-slate-800 bg-slate-900/70 p-4`}>
                <h3 className="font-semibold text-white">{col.label}</h3>
                <p className="text-xs text-slate-500">{tasks.filter((t) => t.status === col.id).length} tasks</p>
                <div className="mt-3 space-y-2">
                  {tasks
                    .filter((t) => t.status === col.id)
                    .map((task) => (
                      <div key={task._id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                        <div className="flex items-start justify-between">
                          <p className="text-sm font-medium text-white">{task.title}</p>
                          <button
                            onClick={() => handleDelete(task._id)}
                            className="text-slate-500 hover:text-rose-400"
                            aria-label={`Delete ${task.title}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <span className={clsx('text-xs capitalize', priorityColors[task.priority])}>
                            {task.priority}
                          </span>
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task._id, e.target.value)}
                            className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-0.5 text-xs text-slate-300"
                            aria-label={`Change status of ${task.title}`}
                          >
                            {statusColumns.map((s) => (
                              <option key={s.id} value={s.id}>{s.label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
