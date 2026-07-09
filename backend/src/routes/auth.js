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

function normalizePath(path) {
  return path?.startsWith('/') ? path : `/${path || ''}`;
}

function withQuery(path, query) {
  const separator = path.includes('?') ? '&' : '?';
  return `${path}${separator}${query}`;
}

function isLoopbackHost(hostname) {
  if (!hostname) return false;
  const host = hostname.toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '::1';
}

function getRequestOrigin(req) {
  const forwardedProto = req.get('x-forwarded-proto');
  const forwardedHost = req.get('x-forwarded-host');

  if (forwardedProto && forwardedHost) {
    const proto = forwardedProto.split(',')[0].trim();
    const host = forwardedHost.split(',')[0].trim();
    return `${proto}://${host}`;
  }

  return `${req.protocol}://${req.get('host')}`;
}

function getEffectiveCallbackUrl(req) {
  const configured = config.github.callbackUrl;
  if (!configured) return `${getRequestOrigin(req)}/api/auth/github/callback`;

  try {
    const configuredUrl = new URL(configured);
    if (isLoopbackHost(configuredUrl.hostname)) {
      const requestUrl = new URL(getRequestOrigin(req));
      if (!isLoopbackHost(requestUrl.hostname)) {
        return `${requestUrl.origin}/api/auth/github/callback`;
      }
    }
    return configured;
  } catch {
    return `${getRequestOrigin(req)}/api/auth/github/callback`;
  }
}

function getClientOriginFromReferer(req) {
  const referer = req.get('referer');
  if (!referer) return null;

  try {
    const refererUrl = new URL(referer);
    return refererUrl.origin;
  } catch {
    return null;
  }
}

function encodeOAuthState(state) {
  return Buffer.from(JSON.stringify(state)).toString('base64url');
}

function decodeOAuthState(encodedState) {
  if (!encodedState) return null;
  try {
    const decoded = Buffer.from(String(encodedState), 'base64url').toString('utf8');
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

function getEffectiveClientUrl(req, state) {
  const stateOrigin = state?.clientOrigin;
  if (stateOrigin) {
    try {
      const parsed = new URL(stateOrigin);
      return parsed.origin;
    } catch {
      // Fall through to configured/runtime defaults.
    }
  }

  const configuredClient = config.clientUrl;
  if (!configuredClient) return getRequestOrigin(req);

  try {
    const configuredUrl = new URL(configuredClient);
    if (isLoopbackHost(configuredUrl.hostname)) {
      const runtimeClientOrigin = getClientOriginFromReferer(req);
      if (runtimeClientOrigin) {
        const runtimeUrl = new URL(runtimeClientOrigin);
        if (!isLoopbackHost(runtimeUrl.hostname)) {
          return runtimeUrl.origin;
        }
      }
    }

    return configuredClient;
  } catch {
    return getRequestOrigin(req);
  }
}

function buildClientRedirect(clientUrl, path) {
  return `${clientUrl}${normalizePath(path)}`;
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

router.get('/status', (req, res) => {
  res.json({
    success: true,
    githubOAuthConfigured: hasValidGitHubOAuthConfig(),
    callbackUrl: getEffectiveCallbackUrl(req),
    clientUrl: config.clientUrl,
  });
});

router.get('/github', (req, res) => {
  if (!hasValidGitHubOAuthConfig()) {
    const clientUrl = getEffectiveClientUrl(req);
    return res.redirect(buildClientRedirect(clientUrl, withQuery(config.clientLoginPath, 'demo=true')));
  }

  const callbackUrl = getEffectiveCallbackUrl(req);
  const clientOrigin = getClientOriginFromReferer(req);

  const params = new URLSearchParams({
    client_id: config.github.clientId,
    redirect_uri: callbackUrl,
    scope: 'read:user user:email repo',
    ...(clientOrigin ? { state: encodeOAuthState({ clientOrigin }) } : {}),
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

router.get(
  '/github/callback',
  asyncHandler(async (req, res) => {
    if (!hasValidGitHubOAuthConfig()) {
      throw new AppError('GitHub OAuth is not configured. Use demo mode or set valid GitHub credentials.', 400);
    }

    const { code, state } = req.query;
    if (!code) throw new AppError('Authorization code missing', 400);

    const decodedState = decodeOAuthState(state);
    const clientUrl = getEffectiveClientUrl(req, decodedState);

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

      res.redirect(buildClientRedirect(clientUrl, withQuery(config.clientAuthSuccessPath, 'auth=success')));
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

    res.redirect(buildClientRedirect(clientUrl, withQuery(config.clientAuthSuccessPath, 'auth=success')));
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
