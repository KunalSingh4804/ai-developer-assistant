import { useState } from 'react';
import { Sparkles, Code, FileText, GitPullRequest, Loader2 } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { useToast } from '../context/useToast';
import api from '../lib/api';

const tools = [
  {
    id: 'analyze',
    title: 'Code Analysis',
    description: 'Analyze code quality, security, and performance',
    icon: Code,
    action: (code, ctx) => api.analyzeCode({ code, context: ctx, title: 'Code Analysis Report' }),
  },
  {
    id: 'review',
    title: 'Code Review',
    description: 'Get AI-powered code review suggestions',
    icon: Sparkles,
    action: (code, ctx) => api.reviewCode({ code, context: ctx, title: 'Code Review Report' }),
  },
  {
    id: 'docs',
    title: 'Documentation Generator',
    description: 'Generate documentation from your code',
    icon: FileText,
    action: (code, ctx) => api.generateDocs({ code, context: ctx, title: 'Generated Documentation' }),
  },
  {
    id: 'pr-summary',
    title: 'PR Summary',
    description: 'Summarize pull request changes and risks',
    icon: GitPullRequest,
    action: (_code, _ctx, prData) => api.summarizePR(prData),
  },
];

export default function AIPage() {
  const [activeTool, setActiveTool] = useState('analyze');
  const [code, setCode] = useState('');
  const [context, setContext] = useState('');
  const [prTitle, setPrTitle] = useState('');
  const [prAuthor, setPrAuthor] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { addToast } = useToast();

  const handleGenerate = async () => {
    const tool = tools.find((t) => t.id === activeTool);
    if (!tool) return;

    if (activeTool === 'pr-summary') {
      if (!prTitle.trim()) {
        addToast('PR title is required', 'warning');
        return;
      }
    } else if (!code.trim()) {
      addToast('Please enter code to analyze', 'warning');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = activeTool === 'pr-summary'
        ? await tool.action(null, null, { title: prTitle, author: prAuthor, description: context })
        : await tool.action(code, context);

      setResult(response.report);
      addToast(
        response.mock ? 'Generated with mock AI (add GEMINI_API_KEY for live results)' : 'Report generated and saved!',
        response.mock ? 'info' : 'success',
      );
    } catch (err) {
      addToast(err.message || 'Generation failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6">
          <p className="text-sm text-cyan-400">AI Tools</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Powered by Gemini AI</h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => setActiveTool(tool.id)}
                className={`rounded-2xl border p-4 text-left transition ${
                  activeTool === tool.id
                    ? 'border-cyan-500/50 bg-cyan-500/5'
                    : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                }`}
              >
                <Icon size={20} className="text-cyan-400" aria-hidden="true" />
                <p className="mt-2 font-semibold text-white">{tool.title}</p>
                <p className="mt-1 text-xs text-slate-400">{tool.description}</p>
              </button>
            );
          })}
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <div className="space-y-4">
            {activeTool === 'pr-summary' ? (
              <>
                <div>
                  <label htmlFor="pr-title" className="text-sm text-slate-400">PR Title</label>
                  <input
                    id="pr-title"
                    value={prTitle}
                    onChange={(e) => setPrTitle(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
                    placeholder="Add Gemini AI integration"
                  />
                </div>
                <div>
                  <label htmlFor="pr-author" className="text-sm text-slate-400">Author</label>
                  <input
                    id="pr-author"
                    value={prAuthor}
                    onChange={(e) => setPrAuthor(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
                    placeholder="username"
                  />
                </div>
              </>
            ) : (
              <div>
                <label htmlFor="code-input" className="text-sm text-slate-400">Code</label>
                <textarea
                  id="code-input"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={12}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-3 font-mono text-sm text-white focus:border-cyan-500 focus:outline-none"
                  placeholder="Paste your code here..."
                />
              </div>
            )}
            <div>
              <label htmlFor="context-input" className="text-sm text-slate-400">Context (optional)</label>
              <input
                id="context-input"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-4 py-2.5 text-white focus:border-cyan-500 focus:outline-none"
                placeholder="Additional context..."
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-50"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              {loading ? 'Generating...' : 'Generate'}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <p className="text-sm text-cyan-400">Result</p>
            {result ? (
              <div className="mt-4 max-h-125 overflow-y-auto">
                <h3 className="font-semibold text-white">{result.title}</h3>
                <pre className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{result.content}</pre>
              </div>
            ) : (
              <p className="mt-8 text-center text-sm text-slate-500">
                Generated reports will appear here and be saved to your reports page.
              </p>
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}
