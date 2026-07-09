const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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

  async request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    if (this.token) headers.Authorization = `Bearer ${this.token}`;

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
  demoLogin(payload = {}) {
    return this.post('/api/auth/demo', payload);
  }

  getMe() {
    return this.get('/api/auth/me');
  }

  getAuthStatus() {
    return this.get('/api/auth/status');
  }

  logout() {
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
}

export const api = new ApiClient(API_URL);
export default api;
