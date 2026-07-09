import { useState } from 'react';
import { Plus, Trash2, Pin } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { ListSkeleton } from '../components/Skeleton';
import { useNotes } from '../hooks/useFetch';
import { useToast } from '../context/useToast';
import api from '../lib/api';

export default function NotesPage() {
  const { data, loading, refetch } = useNotes();
  const { addToast } = useToast();
  const [selected, setSelected] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const notes = data?.data || [];

  const handleCreate = async () => {
    if (!title.trim()) {
      addToast('Title is required', 'warning');
      return;
    }
    try {
      const { data: note } = await api.createNote({ title, content });
      setSelected(note);
      setTitle('');
      setContent('');
      refetch();
      addToast('Note created', 'success');
    } catch {
      addToast('Failed to create note', 'error');
    }
  };

  const handleSave = async () => {
    if (!selected) return;
    try {
      await api.updateNote(selected._id, { title, content });
      refetch();
      addToast('Note saved', 'success');
    } catch {
      addToast('Failed to save note', 'error');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteNote(id);
      if (selected?._id === id) {
        setSelected(null);
        setTitle('');
        setContent('');
      }
      refetch();
      addToast('Note deleted', 'success');
    } catch {
      addToast('Failed to delete note', 'error');
    }
  };

  const selectNote = (note) => {
    setSelected(note);
    setTitle(note.title);
    setContent(note.content || '');
  };

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <p className="text-sm text-cyan-400">Markdown Notes</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Capture ideas and documentation</h2>
        </div>

        <div className="grid gap-6 xl:grid-cols-[280px_1fr]">
          <div className="space-y-2">
            <button
              onClick={() => { setSelected(null); setTitle(''); setContent(''); }}
              className="flex w-full items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/70 px-3 py-2 text-sm text-white hover:bg-slate-800"
            >
              <Plus size={16} /> New Note
            </button>
            {loading ? (
              <ListSkeleton count={3} />
            ) : notes.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">No notes yet</p>
            ) : (
              notes.map((note) => (
                <button
                  key={note._id}
                  onClick={() => selectNote(note)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition ${
                    selected?._id === note._id
                      ? 'bg-cyan-500/15 text-cyan-300'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="truncate">{note.title}</span>
                  {note.isPinned && <Pin size={12} className="text-amber-400" />}
                </button>
              ))
            )}
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full border-b border-slate-800 bg-transparent pb-3 text-xl font-semibold text-white focus:outline-none"
              aria-label="Note title"
            />
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write in Markdown..."
              rows={16}
              className="mt-4 w-full resize-none bg-transparent font-mono text-sm text-slate-300 focus:outline-none"
              aria-label="Note content"
            />
            <div className="mt-4 flex gap-3">
              {selected ? (
                <>
                  <button onClick={handleSave} className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500">
                    Save
                  </button>
                  <button
                    onClick={() => handleDelete(selected._id)}
                    className="flex items-center gap-1 rounded-xl border border-rose-500/30 px-4 py-2 text-sm text-rose-400 hover:bg-rose-500/10"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </>
              ) : (
                <button onClick={handleCreate} className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white hover:bg-cyan-500">
                  Create Note
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
