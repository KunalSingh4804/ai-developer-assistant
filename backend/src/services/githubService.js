import axios from 'axios';
import {
  mockRepositories,
  mockBranches,
  mockCommits,
  mockPullRequests,
  mockIssues,
  mockRepoStats,
} from '../data/mockData.js';
import { logger } from '../utils/logger.js';

const GITHUB_API = 'https://api.github.com';

function githubClient(token) {
  return axios.create({
    baseURL: GITHUB_API,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
    },
  });
}

export async function getRepositories(token) {
  if (!token) {
    logger.debug('No GitHub token — returning mock repositories');
    return { data: mockRepositories, mock: true };
  }

  try {
    const client = githubClient(token);
    const { data } = await client.get('/user/repos', { params: { sort: 'updated', per_page: 30 } });
    return {
      data: data.map((repo) => ({
        id: repo.id,
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        language: repo.language,
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        openIssues: repo.open_issues_count,
        defaultBranch: repo.default_branch,
        updatedAt: repo.updated_at,
        private: repo.private,
      })),
      mock: false,
    };
  } catch (error) {
    logger.warn('GitHub API error, using mock data:', error.message);
    return { data: mockRepositories, mock: true };
  }
}

export async function getBranches(token, owner, repo) {
  if (!token) return { data: mockBranches, mock: true };

  try {
    const client = githubClient(token);
    const { data } = await client.get(`/repos/${owner}/${repo}/branches`);
    return {
      data: data.map((b) => ({
        name: b.name,
        protected: b.protected,
        lastCommit: b.commit?.sha?.slice(0, 7),
      })),
      mock: false,
    };
  } catch {
    return { data: mockBranches, mock: true };
  }
}

export async function getCommits(token, owner, repo) {
  if (!token) return { data: mockCommits, mock: true };

  try {
    const client = githubClient(token);
    const { data } = await client.get(`/repos/${owner}/${repo}/commits`, { params: { per_page: 10 } });
    return {
      data: data.map((c) => ({
        sha: c.sha.slice(0, 7),
        message: c.commit.message.split('\n')[0],
        author: c.commit.author.name,
        date: c.commit.author.date,
      })),
      mock: false,
    };
  } catch {
    return { data: mockCommits, mock: true };
  }
}

export async function getPullRequests(token, owner, repo) {
  if (!token) return { data: mockPullRequests, mock: true };

  try {
    const client = githubClient(token);
    const { data } = await client.get(`/repos/${owner}/${repo}/pulls`, { params: { state: 'all', per_page: 10 } });
    return {
      data: data.map((pr) => ({
        id: pr.number,
        title: pr.title,
        state: pr.merged_at ? 'merged' : pr.state,
        author: pr.user.login,
        createdAt: pr.created_at,
        comments: 0,
      })),
      mock: false,
    };
  } catch {
    return { data: mockPullRequests, mock: true };
  }
}

export async function getIssues(token, owner, repo) {
  if (!token) return { data: mockIssues, mock: true };

  try {
    const client = githubClient(token);
    const { data } = await client.get(`/repos/${owner}/${repo}/issues`, { params: { state: 'all', per_page: 10 } });
    return {
      data: data.filter((i) => !i.pull_request).map((i) => ({
        id: i.number,
        title: i.title,
        state: i.state,
        labels: i.labels.map((l) => l.name),
        author: i.user.login,
        createdAt: i.created_at,
        comments: i.comments,
      })),
      mock: false,
    };
  } catch {
    return { data: mockIssues, mock: true };
  }
}

export async function getRepoStats(token, owner, repo) {
  if (!token) return { data: mockRepoStats, mock: true };

  try {
    const client = githubClient(token);
    const [repoData, languages] = await Promise.all([
      client.get(`/repos/${owner}/${repo}`),
      client.get(`/repos/${owner}/${repo}/languages`),
    ]);

    const totalBytes = Object.values(languages.data).reduce((a, b) => a + b, 0);
    const langPercentages = {};
    for (const [lang, bytes] of Object.entries(languages.data)) {
      langPercentages[lang] = Math.round((bytes / totalBytes) * 100);
    }

    return {
      data: {
        stars: repoData.data.stargazers_count,
        forks: repoData.data.forks_count,
        openIssues: repoData.data.open_issues_count,
        languages: langPercentages,
        defaultBranch: repoData.data.default_branch,
        size: repoData.data.size,
      },
      mock: false,
    };
  } catch {
    return { data: mockRepoStats, mock: true };
  }
}

export async function exchangeGitHubCode(code) {
  const { config } = await import('../config/index.js');

  const { data: tokenData } = await axios.post(
    'https://github.com/login/oauth/access_token',
    {
      client_id: config.github.clientId,
      client_secret: config.github.clientSecret,
      code,
    },
    { headers: { Accept: 'application/json' } },
  );

  if (tokenData.error) {
    throw new Error(tokenData.error_description || tokenData.error);
  }

  const client = githubClient(tokenData.access_token);
  const { data: profile } = await client.get('/user');
  const { data: emails } = await client.get('/user/emails');

  const primaryEmail = emails.find((e) => e.primary)?.email || emails[0]?.email;

  return {
    accessToken: tokenData.access_token,
    profile: {
      githubId: String(profile.id),
      username: profile.login,
      displayName: profile.name || profile.login,
      email: primaryEmail,
      avatarUrl: profile.avatar_url,
    },
  };
}

function mapPublicProfile(profile) {
  return {
    githubId: String(profile.id),
    username: profile.login,
    displayName: profile.name || profile.login,
    email: profile.email,
    avatarUrl: profile.avatar_url,
    role: profile.company ? `${profile.company} Developer` : 'Developer',
    github: {
      profileUrl: profile.html_url,
      bio: profile.bio,
      company: profile.company,
      location: profile.location,
      blog: profile.blog,
      twitterUsername: profile.twitter_username,
      publicRepos: profile.public_repos,
      publicGists: profile.public_gists,
      followers: profile.followers,
      following: profile.following,
      accountCreatedAt: profile.created_at,
      accountUpdatedAt: profile.updated_at,
    },
  };
}

export async function getPublicGitHubProfile({ username, githubId }) {
  if (!username && !githubId) return null;

  try {
    const endpoint = username
      ? `/users/${encodeURIComponent(username)}`
      : `/user/${encodeURIComponent(String(githubId))}`;

    const { data } = await axios.get(`${GITHUB_API}${endpoint}`, {
      headers: { Accept: 'application/vnd.github+json' },
    });

    return mapPublicProfile(data);
  } catch (error) {
    logger.warn('Unable to enrich demo user from GitHub:', error.message);
    return null;
  }
}
