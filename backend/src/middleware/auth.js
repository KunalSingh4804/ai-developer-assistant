import { verifyToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import User from '../models/User.js';
import { isDatabaseConnected } from '../utils/dbState.js';
import { DEMO_USER_ID, getDemoUserRequestShape } from '../utils/demoUser.js';

export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : req.cookies?.token;

    if (!token) {
      throw new AppError('Authentication required', 401);
    }

    const decoded = verifyToken(token);

    if (!isDatabaseConnected() && decoded.id === DEMO_USER_ID) {
      req.user = getDemoUserRequestShape({
        githubId: decoded.githubId,
        username: decoded.username,
        displayName: decoded.displayName,
        email: decoded.email,
        avatarUrl: decoded.avatarUrl,
        role: decoded.role,
        github: decoded.github,
      });
      req.user.githubAccessToken = decoded.githubAccessToken || null;
      next();
      return;
    }

    const user = await User.findById(decoded.id).select('-githubAccessToken');

    if (!user) {
      throw new AppError('User not found', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      next(new AppError('Invalid or expired token', 401));
    } else {
      next(error);
    }
  }
}

export function optionalAuth(req, _res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : req.cookies?.token;

  if (!token) {
    return next();
  }

  try {
    const decoded = verifyToken(token);
    req.userId = decoded.id;
  } catch {
    // ignore invalid token for optional auth
  }
  next();
}
