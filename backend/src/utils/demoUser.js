export const DEMO_USER_ID = 'demo-user';

const demoProfile = {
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
};

export function buildDemoProfile(override = {}) {
  return {
    ...demoProfile,
    ...override,
    github: {
      ...demoProfile.github,
      ...(override.github || {}),
    },
    preferences: {
      ...demoProfile.preferences,
      ...(override.preferences || {}),
    },
  };
}

export function getDemoUserResponse(override = {}) {
  const profile = buildDemoProfile(override);
  return {
    id: DEMO_USER_ID,
    ...profile,
  };
}

export function getDemoUserRequestShape(override = {}) {
  const profile = buildDemoProfile(override);
  return {
    _id: DEMO_USER_ID,
    ...profile,
  };
}
