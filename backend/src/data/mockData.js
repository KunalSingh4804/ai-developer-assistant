export const mockRepositories = [
  {
    id: 1,
    name: 'ai-developer-assistant',
    fullName: 'alexlin/ai-developer-assistant',
    description: 'Full-stack AI-powered developer productivity platform',
    language: 'JavaScript',
    stars: 128,
    forks: 34,
    openIssues: 5,
    defaultBranch: 'main',
    updatedAt: '2026-07-08T14:30:00Z',
    private: false,
  },
  {
    id: 2,
    name: 'payments-service',
    fullName: 'alexlin/payments-service',
    description: 'Microservice for payment processing and billing',
    language: 'TypeScript',
    stars: 45,
    forks: 12,
    openIssues: 3,
    defaultBranch: 'main',
    updatedAt: '2026-07-07T09:15:00Z',
    private: true,
  },
  {
    id: 3,
    name: 'design-system',
    fullName: 'alexlin/design-system',
    description: 'Shared component library and design tokens',
    language: 'TypeScript',
    stars: 89,
    forks: 21,
    openIssues: 8,
    defaultBranch: 'main',
    updatedAt: '2026-07-06T18:45:00Z',
    private: false,
  },
];

export const mockBranches = [
  { name: 'main', protected: true, lastCommit: 'feat: add AI code review', author: 'alexlin', date: '2026-07-08T14:30:00Z' },
  { name: 'feature/gemini-integration', protected: false, lastCommit: 'chore: update dependencies', author: 'nadia', date: '2026-07-08T11:20:00Z' },
  { name: 'fix/auth-token-refresh', protected: false, lastCommit: 'fix: token expiry handling', author: 'jules', date: '2026-07-07T16:45:00Z' },
];

export const mockCommits = [
  { sha: 'a1b2c3d', message: 'feat: add AI code review suggestions', author: 'Alex Lin', date: '2026-07-08T14:30:00Z', additions: 245, deletions: 32 },
  { sha: 'e4f5g6h', message: 'fix: resolve GitHub OAuth redirect', author: 'Nadia K.', date: '2026-07-08T10:15:00Z', additions: 18, deletions: 7 },
  { sha: 'i7j8k9l', message: 'docs: update deployment guide', author: 'Jules M.', date: '2026-07-07T16:45:00Z', additions: 89, deletions: 12 },
];

export const mockPullRequests = [
  { id: 42, title: 'Add Gemini AI integration', state: 'open', author: 'nadia', createdAt: '2026-07-07T09:00:00Z', comments: 5, additions: 320, deletions: 45 },
  { id: 41, title: 'Fix authentication middleware', state: 'merged', author: 'jules', createdAt: '2026-07-05T14:30:00Z', comments: 3, additions: 56, deletions: 23 },
  { id: 40, title: 'Dashboard UI improvements', state: 'open', author: 'alexlin', createdAt: '2026-07-04T11:00:00Z', comments: 8, additions: 180, deletions: 67 },
];

export const mockIssues = [
  { id: 15, title: 'Socket.io connection drops on mobile', state: 'open', labels: ['bug', 'mobile'], author: 'mina', createdAt: '2026-07-08T08:00:00Z', comments: 2 },
  { id: 14, title: 'Add rate limiting to AI endpoints', state: 'open', labels: ['enhancement', 'security'], author: 'nadia', createdAt: '2026-07-06T15:30:00Z', comments: 4 },
  { id: 13, title: 'Update README with deployment steps', state: 'closed', labels: ['documentation'], author: 'jules', createdAt: '2026-07-05T10:00:00Z', comments: 1 },
];

export const mockRepoStats = {
  contributors: 8,
  commits: 342,
  pullRequests: { open: 2, merged: 45, closed: 3 },
  issues: { open: 5, closed: 38 },
  languages: { JavaScript: 45, TypeScript: 35, CSS: 12, Other: 8 },
  codeFrequency: [
    { week: 'W1', additions: 1200, deletions: 400 },
    { week: 'W2', additions: 890, deletions: 320 },
    { week: 'W3', additions: 1450, deletions: 280 },
    { week: 'W4', additions: 980, deletions: 510 },
  ],
};

export const mockActivities = [
  { type: 'ai_review', title: 'Gemini review completed', detail: 'Suggested 4 refactors in payments service', timestamp: '2026-07-08T14:30:00Z' },
  { type: 'issue', title: 'New issue triaged', detail: 'Incident backlog reduced by 18%', timestamp: '2026-07-08T11:00:00Z' },
  { type: 'docs', title: 'Docs refreshed', detail: 'Onboarding guide synced with current workflows', timestamp: '2026-07-07T16:45:00Z' },
  { type: 'pr', title: 'PR #42 approved', detail: 'Gemini AI integration ready for merge', timestamp: '2026-07-07T09:00:00Z' },
  { type: 'deploy', title: 'Production deploy', detail: 'v1.2.0 deployed successfully', timestamp: '2026-07-06T18:00:00Z' },
];

export const mockTeamMembers = [
  { id: '1', name: 'Nadia K.', role: 'Platform Lead', focus: 'Release confidence', status: 'online', avatarUrl: null },
  { id: '2', name: 'Jules M.', role: 'Frontend Engineer', focus: 'Experience quality', status: 'online', avatarUrl: null },
  { id: '3', name: 'Mina R.', role: 'Backend Engineer', focus: 'Reliability', status: 'away', avatarUrl: null },
  { id: '4', name: 'Alex Lin', role: 'Staff Engineer', focus: 'Architecture', status: 'online', avatarUrl: null },
];

export const mockNotifications = [
  { type: 'success', title: 'AI report saved', message: 'Code review summary saved to your reports', read: false },
  { type: 'info', title: 'New PR opened', message: 'PR #42: Add Gemini AI integration', read: false },
  { type: 'warning', title: 'Review needed', message: '2 pull requests awaiting your review', read: true },
];

export const mockAIInsights = [
  { id: 1, type: 'risk', title: 'Auth token expiry', severity: 'high', description: 'JWT tokens may expire during long sessions without refresh logic' },
  { id: 2, type: 'performance', title: 'N+1 query pattern', severity: 'medium', description: 'Repository list endpoint may trigger multiple DB lookups' },
  { id: 3, type: 'quality', title: 'Missing error boundaries', severity: 'low', description: 'Some dashboard widgets lack error boundary wrappers' },
  { id: 4, type: 'security', title: 'Rate limiting', severity: 'medium', description: 'AI endpoints should have stricter rate limits in production' },
];
