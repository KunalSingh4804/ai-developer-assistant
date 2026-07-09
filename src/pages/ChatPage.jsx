import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import clsx from 'clsx';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../context/useAuth';

export default function ChatPage() {
  const { user } = useAuth();
  const token = localStorage.getItem('token');
  const { connected, messages, sendMessage, onlineUsers } = useSocket(token);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !connected) return;
    sendMessage(input.trim());
    setInput('');
  };

  return (
    <ErrorBoundary>
      <div className="space-y-4">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-cyan-400">Team Chat</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Real-time messaging</h2>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <span className={clsx('h-2 w-2 rounded-full', connected ? 'bg-emerald-500' : 'bg-slate-500')} />
              <span className="text-slate-400">{connected ? `${onlineUsers.length} online` : 'Connecting...'}</span>
            </div>
          </div>
        </div>

        <div className="flex h-[calc(100dvh-260px)] min-h-105 flex-col rounded-2xl border border-slate-800 bg-slate-900/70 sm:h-[calc(100dvh-280px)]">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <p className="text-center text-sm text-slate-500 py-8">No messages yet. Say hello to your team!</p>
            ) : (
              messages.map((msg, i) => {
                const isOwn = msg.username === user?.username;
                return (
                  <div key={msg.id || i} className={clsx('flex', isOwn ? 'justify-end' : 'justify-start')}>
                    <div className={clsx(
                      'max-w-[85%] rounded-2xl px-4 py-2.5 sm:max-w-[70%]',
                      isOwn ? 'bg-cyan-600/20 text-white' : 'bg-slate-800 text-slate-200',
                    )}>
                      {!isOwn && <p className="text-xs font-medium text-cyan-400">{msg.username}</p>}
                      <p className="text-sm">{msg.content}</p>
                      {msg.createdAt && (
                        <p className="mt-1 text-[10px] text-slate-500">
                          {new Date(msg.createdAt).toLocaleTimeString()}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="border-t border-slate-800 p-4">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={connected ? 'Type a message...' : 'Connecting...'}
                disabled={!connected}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-white focus:border-cyan-500 focus:outline-none disabled:opacity-50"
                aria-label="Chat message"
              />
              <button
                type="submit"
                disabled={!connected || !input.trim()}
                className="rounded-xl bg-cyan-600 px-4 py-2.5 text-white hover:bg-cyan-500 disabled:opacity-50 sm:w-auto"
                aria-label="Send message"
              >
                <Send size={18} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </ErrorBoundary>
  );
}
