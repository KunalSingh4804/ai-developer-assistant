import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell, Bot, FolderKanban, LayoutDashboard, LogOut,
  Sparkles, Users, GitBranch, CheckSquare, StickyNote, MessageSquare,
} from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';
import { useAuth } from '../context/useAuth';
import { useNotifications } from '../hooks/useFetch';
import NotificationPanel from '../components/NotificationPanel';

const navItems = [
  { label: 'Dashboard', path: '/app', icon: LayoutDashboard },
  { label: 'Repositories', path: '/app/repos', icon: GitBranch },
  { label: 'AI Tools', path: '/app/ai', icon: Sparkles },
  { label: 'Reports', path: '/app/reports', icon: FolderKanban },
  { label: 'Tasks', path: '/app/tasks', icon: CheckSquare },
  { label: 'Notes', path: '/app/notes', icon: StickyNote },
  { label: 'Team', path: '/app/team', icon: Users },
  { label: 'Chat', path: '/app/chat', icon: MessageSquare },
];

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const { data: notifData } = useNotifications();
  const unreadCount = notifData?.data?.filter((n) => !n.read).length || 0;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.displayName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        <aside className="w-full border-b border-slate-800 bg-slate-900/70 p-3 sm:p-4 lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:border-b-0 lg:border-r lg:p-6">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
            <div className="rounded-xl bg-cyan-500/15 p-2 text-cyan-400">
              <Bot size={20} aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold">AI Developer Assistant</p>
              <p className="text-xs text-slate-400">Productivity OS</p>
            </div>
          </div>

          <nav className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:mt-6 lg:block lg:space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    clsx(
                      'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm transition lg:gap-3 lg:px-3 lg:py-2.5',
                      isActive ? 'bg-cyan-500/15 text-cyan-300' : 'text-slate-400 hover:bg-slate-800 hover:text-white',
                    )
                  }
                >
                  <Icon size={18} aria-hidden="true" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-6 hidden rounded-2xl border border-slate-800 bg-slate-950/70 p-4 lg:block">
            <div className="flex items-center gap-2 text-sm text-slate-300">
              <FolderKanban size={16} className="text-cyan-400" aria-hidden="true" />
              Connected repos
            </div>
            <p className="mt-2 text-2xl font-semibold">12</p>
            <p className="text-sm text-slate-500">Across 4 active teams</p>
          </div>
        </aside>

        <main className="flex-1">
          <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-cyan-400 sm:text-sm sm:tracking-[0.32em]">Developer command center</p>
                <h1 className="text-lg font-semibold text-white sm:text-xl">AI-assisted delivery at a glance</h1>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative rounded-full border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
                    aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
                  >
                    <Bell size={16} aria-hidden="true" />
                    {unreadCount > 0 && (
                      <span className="absolute right-1 top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-rose-500 text-[8px] text-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                  {showNotifications && (
                    <NotificationPanel onClose={() => setShowNotifications(false)} />
                  )}
                </div>
                <div className="flex items-center gap-3 rounded-full border border-slate-700 bg-slate-950/80 px-3 py-2">
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full" />
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-cyan-400 to-indigo-500 text-sm font-semibold text-white">
                      {initials}
                    </div>
                  )}
                  <div className="hidden sm:block">
                    <p className="text-sm font-medium text-white">{user?.displayName || user?.username}</p>
                    <p className="text-xs text-slate-500">{user?.role || 'Developer'}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    aria-label="Log out"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            </div>
          </header>

          <div className="p-4 sm:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
