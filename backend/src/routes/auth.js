import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate } from '../middleware/auth.js';
import { signToken } from '../utils/jwt.js';
import { config } from '../config/index.js';
import { AppError } from '../utils/AppError.js';
import User from '../models/User.js';
import { exchangeGitHubCode, getPublicGitHubProfile } from '../services/githubService.js';
import { isDatabaseConnected } from '../utils/dbState.js';
import { DEMO_USER_ID, getDemoUserResponse } from '../utils/demoUser.js';

const router = Router();

function buildClientRedirect(path) {
  const normalized = path?.startsWith('/') ? path : `/${path || ''}`;
  return `${config.clientUrl}${normalized}`;
}

function withQuery(path, query) {
  const separator = path.includes('?') ? '&' : '?';
  return `${path}${separator}${query}`;
}

function hasValidGitHubOAuthConfig() {
  const clientId = (config.github.clientId || '').trim();
  const clientSecret = (config.github.clientSecret || '').trim();

  if (!clientId || !clientSecret) return false;

  const placeholderPrefixes = ['your_', 'example_', 'replace_'];
  const lowerClientId = clientId.toLowerCase();
  const lowerSecret = clientSecret.toLowerCase();

  return !placeholderPrefixes.some((prefix) =>
    lowerClientId.startsWith(prefix) || lowerSecret.startsWith(prefix),
  );
}

router.get('/status', (_req, res) => {
  res.json({
    success: true,
    githubOAuthConfigured: hasValidGitHubOAuthConfig(),
    callbackUrl: config.github.callbackUrl,
    clientUrl: config.clientUrl,
  });
});

router.get('/github', (req, res) => {
  if (!hasValidGitHubOAuthConfig()) {
    return res.redirect(buildClientRedirect(withQuery(config.clientLoginPath, 'demo=true')));
  }

  const params = new URLSearchParams({
    client_id: config.github.clientId,
    redirect_uri: config.github.callbackUrl,
    scope: 'read:user user:email repo',
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

router.get(
  '/github/callback',
  asyncHandler(async (req, res) => {
    if (!hasValidGitHubOAuthConfig()) {
      throw new AppError('GitHub OAuth is not configured. Use demo mode or set valid GitHub credentials.', 400);
    }

    const { code } = req.query;
    if (!code) throw new AppError('Authorization code missing', 400);

    const { accessToken, profile } = await exchangeGitHubCode(code);

    if (!isDatabaseConnected()) {
      const offlineUser = {
        githubId: profile.githubId,
        username: profile.username,
        displayName: profile.displayName,
        email: profile.email,
        avatarUrl: profile.avatarUrl,
        role: 'Developer',
        github: {
          profileUrl: profile.username ? `https://github.com/${profile.username}` : null,
        },
      };

      const token = signToken({
        id: DEMO_USER_ID,
        githubId: offlineUser.githubId,
        username: offlineUser.username,
        displayName: offlineUser.displayName,
        email: offlineUser.email,
        avatarUrl: offlineUser.avatarUrl,
        role: offlineUser.role,
        github: offlineUser.github,
        githubAccessToken: accessToken,
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.redirect(buildClientRedirect(withQuery(config.clientAuthSuccessPath, 'auth=success')));
      return;
    }

    let user = await User.findOne({ githubId: profile.githubId });

    if (user) {
      user.githubAccessToken = accessToken;
      user.lastLoginAt = new Date();
      await user.save();
    } else {
      user = await User.create({
        ...profile,
        githubAccessToken: accessToken,
        lastLoginAt: new Date(),
      });
    }

    const token = signToken({ id: user._id, username: user.username });

    res.cookie('token', token, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.redirect(buildClientRedirect(withQuery(config.clientAuthSuccessPath, 'auth=success')));
  }),
);

router.post(
  '/demo',
  asyncHandler(async (req, res) => {
    const githubUsername = req.body?.githubUsername || config.github.demoUsername;
    const githubId = req.body?.githubId || config.github.demoUserId;
    const enrichedDemo = (await getPublicGitHubProfile({ username: githubUsername, githubId })) || {};

    if (!isDatabaseConnected()) {
      const demoUser = getDemoUserResponse(enrichedDemo);
      const token = signToken({
        id: DEMO_USER_ID,
        githubId: demoUser.githubId,
        username: demoUser.username,
        displayName: demoUser.displayName,
        email: demoUser.email,
        avatarUrl: demoUser.avatarUrl,
        role: demoUser.role,
        github: demoUser.github,
      });

      res.cookie('token', token, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      res.json({
        success: true,
        token,
        user: demoUser,
        mock: true,
      });
      return;
    }

    let user = await User.findOne({ username: 'demo-user' });

    const profilePayload = {
      githubId: enrichedDemo.githubId,
      username: enrichedDemo.username || 'demo-user',
      displayName: enrichedDemo.displayName || 'Alex Lin',
      email: enrichedDemo.email || 'demo@ai-dev-assistant.dev',
      avatarUrl: enrichedDemo.avatarUrl || null,
      role: enrichedDemo.role || 'Staff Engineer',
      lastLoginAt: new Date(),
    };

    if (!user) {
      user = await User.create(profilePayload);
    } else {
      user.githubId = profilePayload.githubId || user.githubId;
      user.username = profilePayload.username;
      user.displayName = profilePayload.displayName;
      user.email = profilePayload.email;
      user.avatarUrl = profilePayload.avatarUrl;
      user.role = profilePayload.role;
      user.lastLoginAt = profilePayload.lastLoginAt;
      await user.save();
    }

    const token = signToken({ id: user._id, username: user.username });

    res.cookie('token', token, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        githubId: user.githubId,
        username: user.username,
        displayName: user.displayName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        role: user.role,
        github: enrichedDemo.github || null,
      },
    });
  }),
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      user: {
        id: req.user._id,
        githubId: req.user.githubId,
        username: req.user.username,
        displayName: req.user.displayName,
        email: req.user.email,
        avatarUrl: req.user.avatarUrl,
        role: req.user.role,
        github: req.user.github || null,
        preferences: req.user.preferences,
      },
    });
  }),
);

router.post('/logout', (_req, res) => {
  res.clearCookie('token');
  res.json({ success: true, message: 'Logged out successfully' });
});

export default router;
