import clsx from 'clsx';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { CardSkeleton } from '../components/Skeleton';
import { useTeam } from '../hooks/useFetch';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../context/useAuth';

const statusColors = {
  online: 'bg-emerald-500',
  away: 'bg-amber-500',
  offline: 'bg-slate-500',
};

export default function TeamPage() {
  const { data, loading } = useTeam();
  const { user } = useAuth();
  const token = localStorage.getItem('token');
  const { onlineUsers, connected } = useSocket(token);
  const members = data?.data || [];

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-cyan-400">Team workspace</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Realtime collaboration and shared notes</h2>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className={clsx('h-2 w-2 rounded-full', connected ? 'bg-emerald-500' : 'bg-slate-500')} />
              <span className="text-slate-400">{connected ? 'Connected' : 'Offline'}</span>
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
          ) : (
            members.map((member) => {
              const isOnline = onlineUsers.some((u) => u.username === member.name.split(' ')[0].toLowerCase()) || member.status === 'online';
              return (
                <div key={member.id} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 text-sm font-semibold text-white">
                        {member.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                      </div>
                      <span className={clsx('absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-slate-900', statusColors[isOnline ? 'online' : member.status])} />
                    </div>
                    <div>
                      <p className="font-semibold text-white">
                        {member.name}
                        {member.name.includes(user?.displayName?.split(' ')[0] || '___') && (
                          <span className="ml-1 text-xs text-cyan-400">(you)</span>
                        )}
                      </p>
                      <p className="text-sm text-slate-400">{member.role}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-cyan-400">{member.focus}</p>
                </div>
              );
            })
          )}
        </div>

        {onlineUsers.length > 0 && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-sm text-cyan-400">Online now ({onlineUsers.length})</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {onlineUsers.map((u) => (
                <span key={u.id} className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-sm text-emerald-300">
                  {u.username}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
