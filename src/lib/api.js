const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const PUBLIC_DEMO_TOKEN_PREFIX = 'public-demo-';
const PUBLIC_DEMO_KEY = 'ada_public_demo_state_v1';

const mockInsights = [
  {
    id: 'ins-1',
    severity: 'medium',
    title: 'Review queue is growing',
    description: 'Pull requests are waiting longer than usual. Consider pairing on reviews.',
  },
  {
    id: 'ins-2',
    severity: 'low',
    title: 'Task flow is stable',
    description: 'Most active tasks are progressing normally this week.',
  },
  {
    id: 'ins-3',
    severity: 'high',
    title: 'Release checklist incomplete',
    description: 'A few deployment checks are pending before production rollout.',
  },
];

const mockTeam = [
  { id: 't1', name: 'Alex Lin', role: 'Staff Engineer', status: 'online', focus: 'Release quality gates' },
  { id: 't2', name: 'Sam Patel', role: 'Frontend Engineer', status: 'away', focus: 'UI polish and accessibility' },
  { id: 't3', name: 'Nina Wong', role: 'Backend Engineer', status: 'online', focus: 'API reliability and auth' },
  { id: 't4', name: 'Chris Kim', role: 'Product Engineer', status: 'offline', focus: 'Task workflow improvements' },
];

const mockRepos = [
  {
    id: 1,
    name: 'ai-developer-assistant',
    fullName: 'kunalsingh4804/ai-developer-assistant',
    description: 'Full-stack developer productivity platform',
    language: 'JavaScript',
    stars: 0,
    forks: 0,
    openIssues: 0,
    defaultBranch: 'main',
    updatedAt: new Date().toISOString(),
    private: false,
  },
];

function nowIso() {
  return new Date().toISOString();
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function defaultPublicDemoState() {
  return {
    user: {
      id: 'demo-user',
      githubId: null,
      username: 'demo-user',
      displayName: 'Alex Lin',
      email: 'demo@ai-dev-assistant.dev',
      avatarUrl: null,
      role: 'Staff Engineer',
      github: {
        profileUrl: null,
        bio: null,
        company: null,
        location: null,
        blog: null,
        twitterUsername: null,
        publicRepos: 0,
        publicGists: 0,
        followers: 0,
        following: 0,
        accountCreatedAt: null,
        accountUpdatedAt: null,
      },
      preferences: {
        theme: 'dark',
        notifications: true,
      },
    },
    notes: [],
    tasks: [],
    reports: [],
    notifications: [
      {
        _id: makeId('notif'),
        type: 'info',
        title: 'Public Demo Mode',
        message: 'You are using browser-only demo mode. Data is stored in this browser.',
        read: false,
        createdAt: nowIso(),
      },
    ],
    activity: [
      {
        _id: makeId('act'),
        type: 'system',
        title: 'Demo session started',
        detail: 'Public browser-only mode is active.',
        createdAt: nowIso(),
      },
    ],
  };
}

class ApiClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }

  isPublicDemoToken() {
    return typeof this.token === 'string' && this.token.startsWith(PUBLIC_DEMO_TOKEN_PREFIX);
  }

  getPublicDemoState() {
    const raw = localStorage.getItem(PUBLIC_DEMO_KEY);
    if (!raw) {
      const initial = defaultPublicDemoState();
      localStorage.setItem(PUBLIC_DEMO_KEY, JSON.stringify(initial));
      return initial;
    }

    try {
      return JSON.parse(raw);
    } catch {
      const initial = defaultPublicDemoState();
      localStorage.setItem(PUBLIC_DEMO_KEY, JSON.stringify(initial));
      return initial;
    }
  }

  setPublicDemoState(nextState) {
    localStorage.setItem(PUBLIC_DEMO_KEY, JSON.stringify(nextState));
  }

  isNetworkLikeError(error) {
    const message = String(error?.message || '').toLowerCase();
    return (
      message.includes('failed to fetch') ||
      message.includes('networkerror') ||
      message.includes('load failed') ||
      message.includes('cors') ||
      message.includes('err_failed')
    );
  }

  async request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;

    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        headers,
        credentials: 'include',
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || `Request failed: ${response.status}`);
      }

      return data;
    } catch (error) {
      if (this.isPublicDemoToken() && this.isNetworkLikeError(error)) {
        return this.handlePublicDemoRequest(path, options);
      }
      throw error;
    }
  }

  get(path) {
    return this.request(path);
  }

  post(path, body) {
    return this.request(path, { method: 'POST', body: JSON.stringify(body) });
  }

  put(path, body) {
    return this.request(path, { method: 'PUT', body: JSON.stringify(body) });
  }

  patch(path, body) {
    return this.request(path, { method: 'PATCH', body: JSON.stringify(body) });
  }

  delete(path) {
    return this.request(path, { method: 'DELETE' });
  }

  // Auth
  async demoLogin(payload = {}) {
    try {
      return await this.post('/api/auth/demo', payload);
    } catch (error) {
      if (!this.isNetworkLikeError(error)) throw error;

      const state = this.getPublicDemoState();
      const input = String(payload.githubUsername || payload.githubId || '').trim();
      const username = input && !/^\d+$/.test(input) ? input : state.user.username;

      const user = {
        ...state.user,
        username,
        displayName: username === 'demo-user' ? state.user.displayName : username,
        github: {
          ...state.user.github,
          profileUrl: username && username !== 'demo-user' ? `https://github.com/${username}` : null,
        },
      };

      const nextState = { ...state, user };
      this.setPublicDemoState(nextState);

      return {
        success: true,
        token: `${PUBLIC_DEMO_TOKEN_PREFIX}${Date.now()}`,
        user,
        mock: true,
        publicDemo: true,
      };
    }
  }

  async getMe() {
    if (this.isPublicDemoToken()) {
      const state = this.getPublicDemoState();
      return { success: true, user: state.user, mock: true, publicDemo: true };
    }
    return this.get('/api/auth/me');
  }

  async getAuthStatus() {
    try {
      return await this.get('/api/auth/status');
    } catch (error) {
      if (this.isPublicDemoToken() && this.isNetworkLikeError(error)) {
        return {
          success: true,
          githubOAuthConfigured: false,
          callbackUrl: null,
          clientUrl: window.location.origin,
          mock: true,
          publicDemo: true,
        };
      }
      throw error;
    }
  }

  async logout() {
    if (this.isPublicDemoToken()) {
      return { success: true, message: 'Logged out', mock: true, publicDemo: true };
    }
    return this.post('/api/auth/logout');
  }

  getGitHubAuthUrl() {
    return `${this.baseUrl}/api/auth/github`;
  }

  // Dashboard
  getStats() {
    return this.get('/api/stats');
  }

  getActivity() {
    return this.get('/api/activity');
  }

  getInsights() {
    return this.get('/api/insights');
  }

  getNotifications() {
    return this.get('/api/notifications');
  }

  markNotificationRead(id) {
    return this.patch(`/api/notifications/${id}/read`);
  }

  markAllNotificationsRead() {
    return this.patch('/api/notifications/read-all');
  }

  // GitHub
  getRepos() {
    return this.get('/api/github/repos');
  }

  getRepoStats(owner, repo) {
    return this.get(`/api/github/repos/${owner}/${repo}/stats`);
  }

  getBranches(owner, repo) {
    return this.get(`/api/github/repos/${owner}/${repo}/branches`);
  }

  getCommits(owner, repo) {
    return this.get(`/api/github/repos/${owner}/${repo}/commits`);
  }

  getPullRequests(owner, repo) {
    return this.get(`/api/github/repos/${owner}/${repo}/pulls`);
  }

  getIssues(owner, repo) {
    return this.get(`/api/github/repos/${owner}/${repo}/issues`);
  }

  // AI
  analyzeCode(payload) {
    return this.post('/api/ai/analyze', payload);
  }

  reviewCode(payload) {
    return this.post('/api/ai/review', payload);
  }

  generateDocs(payload) {
    return this.post('/api/ai/docs', payload);
  }

  summarizePR(payload) {
    return this.post('/api/ai/pr-summary', payload);
  }

  // Reports
  getReports() {
    return this.get('/api/reports');
  }

  getReport(id) {
    return this.get(`/api/reports/${id}`);
  }

  deleteReport(id) {
    return this.delete(`/api/reports/${id}`);
  }

  // Notes
  getNotes() {
    return this.get('/api/notes');
  }

  createNote(data) {
    return this.post('/api/notes', data);
  }

  updateNote(id, data) {
    return this.put(`/api/notes/${id}`, data);
  }

  deleteNote(id) {
    return this.delete(`/api/notes/${id}`);
  }

  // Tasks
  getTasks() {
    return this.get('/api/tasks');
  }

  createTask(data) {
    return this.post('/api/tasks', data);
  }

  updateTask(id, data) {
    return this.put(`/api/tasks/${id}`, data);
  }

  deleteTask(id) {
    return this.delete(`/api/tasks/${id}`);
  }

  // Team
  getTeam() {
    return this.get('/api/team');
  }

  handlePublicDemoRequest(path, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : {};

    const state = this.getPublicDemoState();

    const writeState = (nextState) => {
      this.setPublicDemoState(nextState);
      return nextState;
    };

    const createReportFromAI = (type, title, content) => {
      const report = {
        _id: makeId('rep'),
        type,
        title,
        content,
        status: 'saved',
        createdAt: nowIso(),
      };
      const nextState = writeState({
        ...state,
        reports: [report, ...state.reports],
        activity: [
          {
            _id: makeId('act'),
            type: `ai_${type}`,
            title: `AI ${type.replace('_', ' ')} completed`,
            detail: title,
            createdAt: nowIso(),
          },
          ...state.activity,
        ].slice(0, 50),
      });
      return { report, nextState };
    };

    if (path === '/api/auth/me' && method === 'GET') {
      return { success: true, user: state.user, mock: true, publicDemo: true };
    }

    if (path === '/api/stats' && method === 'GET') {
      const activeTasks = state.tasks.filter((t) => t.status !== 'done').length;
      const unreadNotifications = state.notifications.filter((n) => !n.read).length;
      return {
        success: true,
        data: {
          repositoryHealth: 92,
          aiInsights: mockInsights.length,
          prVelocity: '3.2x',
          weeklyFocus: 74,
          riskPosture: 'Low',
          warnings: 2,
          reportCount: state.reports.length,
          activeTasks,
          noteCount: state.notes.length,
          unreadNotifications,
          connectedRepos: 12,
        },
        mock: true,
        publicDemo: true,
      };
    }

    if (path === '/api/activity' && method === 'GET') {
      return { success: true, data: state.activity, mock: true, publicDemo: true };
    }

    if (path === '/api/insights' && method === 'GET') {
      return { success: true, data: mockInsights, mock: true, publicDemo: true };
    }

    if (path === '/api/reports' && method === 'GET') {
      return { success: true, data: state.reports, mock: true, publicDemo: true };
    }

    if (path.startsWith('/api/reports/') && method === 'DELETE') {
      const reportId = path.split('/').pop();
      const nextState = writeState({
        ...state,
        reports: state.reports.filter((r) => r._id !== reportId),
      });
      return { success: true, message: 'Report deleted', data: nextState.reports, mock: true, publicDemo: true };
    }

    if (path === '/api/notes' && method === 'GET') {
      return { success: true, data: state.notes, mock: true, publicDemo: true };
    }

    if (path === '/api/notes' && method === 'POST') {
      const note = {
        _id: makeId('note'),
        title: body.title || 'Untitled Note',
        content: body.content || '',
        tags: body.tags || [],
        isPinned: Boolean(body.isPinned),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      writeState({ ...state, notes: [note, ...state.notes] });
      return { success: true, data: note, mock: true, publicDemo: true };
    }

    if (path.startsWith('/api/notes/') && method === 'PUT') {
      const noteId = path.split('/').pop();
      let updated = null;
      const nextNotes = state.notes.map((n) => {
        if (n._id !== noteId) return n;
        updated = { ...n, ...body, updatedAt: nowIso() };
        return updated;
      });
      writeState({ ...state, notes: nextNotes });
      return { success: true, data: updated, mock: true, publicDemo: true };
    }

    if (path.startsWith('/api/notes/') && method === 'DELETE') {
      const noteId = path.split('/').pop();
      writeState({ ...state, notes: state.notes.filter((n) => n._id !== noteId) });
      return { success: true, message: 'Note deleted', mock: true, publicDemo: true };
    }

    if (path === '/api/tasks' && method === 'GET') {
      return { success: true, data: state.tasks, mock: true, publicDemo: true };
    }

    if (path === '/api/tasks' && method === 'POST') {
      const task = {
        _id: makeId('task'),
        title: body.title || 'New Task',
        description: body.description || '',
        status: body.status || 'todo',
        priority: body.priority || 'medium',
        tags: body.tags || [],
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      writeState({ ...state, tasks: [task, ...state.tasks] });
      return { success: true, data: task, mock: true, publicDemo: true };
    }

    if (path.startsWith('/api/tasks/') && method === 'PUT') {
      const taskId = path.split('/').pop();
      let updated = null;
      const nextTasks = state.tasks.map((t) => {
        if (t._id !== taskId) return t;
        updated = { ...t, ...body, updatedAt: nowIso() };
        return updated;
      });
      writeState({ ...state, tasks: nextTasks });
      return { success: true, data: updated, mock: true, publicDemo: true };
    }

    if (path.startsWith('/api/tasks/') && method === 'DELETE') {
      const taskId = path.split('/').pop();
      writeState({ ...state, tasks: state.tasks.filter((t) => t._id !== taskId) });
      return { success: true, message: 'Task deleted', mock: true, publicDemo: true };
    }

    if (path === '/api/team' && method === 'GET') {
      return { success: true, data: mockTeam, mock: true, publicDemo: true };
    }

    if (path === '/api/notifications' && method === 'GET') {
      return { success: true, data: state.notifications, mock: true, publicDemo: true };
    }

    if (path === '/api/notifications/read-all' && method === 'PATCH') {
      const nextNotifications = state.notifications.map((n) => ({ ...n, read: true }));
      writeState({ ...state, notifications: nextNotifications });
      return { success: true, message: 'All notifications marked as read', mock: true, publicDemo: true };
    }

    if (path.startsWith('/api/notifications/') && path.endsWith('/read') && method === 'PATCH') {
      const notifId = path.split('/')[3];
      const nextNotifications = state.notifications.map((n) => (n._id === notifId ? { ...n, read: true } : n));
      const updated = nextNotifications.find((n) => n._id === notifId) || null;
      writeState({ ...state, notifications: nextNotifications });
      return { success: true, data: updated, mock: true, publicDemo: true };
    }

    if (path === '/api/github/repos' && method === 'GET') {
      return { success: true, data: mockRepos, mock: true, publicDemo: true };
    }

    if (path.startsWith('/api/github/repos/') && method === 'GET') {
      return { success: true, data: [], mock: true, publicDemo: true };
    }

    if (path === '/api/ai/analyze' && method === 'POST') {
      const title = body.title || 'Code Analysis Report';
      const content = [
        '## Summary',
        'Public demo mode generated this analysis locally.',
        '',
        '## Highlights',
        '- Code structure is readable and concise.',
        '- Add tests for edge-case handling where relevant.',
        '- Consider stronger input validation for production paths.',
      ].join('\n');
      const { report } = createReportFromAI('code_analysis', title, content);
      return { success: true, report, mock: true, publicDemo: true };
    }

    if (path === '/api/ai/review' && method === 'POST') {
      const title = body.title || 'Code Review Report';
      const content = [
        '## Review Notes',
        '- Naming and readability are good overall.',
        '- Add boundary tests for async and network failure states.',
        '- Track error paths with user-friendly fallback messages.',
      ].join('\n');
      const { report } = createReportFromAI('code_review', title, content);
      return { success: true, report, mock: true, publicDemo: true };
    }

    if (path === '/api/ai/docs' && method === 'POST') {
      const title = body.title || 'Generated Documentation';
      const content = [
        '# API/Feature Documentation',
        '',
        'This output is generated in public demo mode.',
        '',
        '## Inputs',
        '- Code snippet',
        '- Optional context',
        '',
        '## Outputs',
        '- Structured report with recommendations',
      ].join('\n');
      const { report } = createReportFromAI('documentation', title, content);
      return { success: true, report, mock: true, publicDemo: true };
    }

    if (path === '/api/ai/pr-summary' && method === 'POST') {
      const title = body.title ? `PR Summary: ${body.title}` : 'PR Summary';
      const content = [
        '## Pull Request Summary',
        `- Title: ${body.title || 'N/A'}`,
        `- Author: ${body.author || 'N/A'}`,
        '',
        '## Risk',
        '- Medium: Validate deployment and OAuth callback settings before release.',
      ].join('\n');
      const { report } = createReportFromAI('pr_summary', title, content);
      return { success: true, report, mock: true, publicDemo: true };
    }

    throw new Error('Public demo endpoint is not available for this action yet');
  }
}

export const api = new ApiClient(API_URL);
export default api;
