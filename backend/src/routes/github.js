import { Router } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate } from '../middleware/auth.js';
import User from '../models/User.js';
import {
  getRepositories,
  getBranches,
  getCommits,
  getPullRequests,
  getIssues,
  getRepoStats,
} from '../services/githubService.js';
import { isDatabaseConnected } from '../utils/dbState.js';

const router = Router();

router.use(authenticate);

async function getUserToken(userId, requestUser) {
  if (!isDatabaseConnected()) return requestUser?.githubAccessToken || null;
  const user = await User.findById(userId).select('+githubAccessToken');
  return user?.githubAccessToken || null;
}

router.get(
  '/repos',
  asyncHandler(async (req, res) => {
    const token = await getUserToken(req.user._id, req.user);
    const result = await getRepositories(token);
    res.json({ success: true, ...result });
  }),
);

router.get(
  '/repos/:owner/:repo/branches',
  asyncHandler(async (req, res) => {
    const token = await getUserToken(req.user._id, req.user);
    const result = await getBranches(token, req.params.owner, req.params.repo);
    res.json({ success: true, ...result });
  }),
);

router.get(
  '/repos/:owner/:repo/commits',
  asyncHandler(async (req, res) => {
    const token = await getUserToken(req.user._id, req.user);
    const result = await getCommits(token, req.params.owner, req.params.repo);
    res.json({ success: true, ...result });
  }),
);

router.get(
  '/repos/:owner/:repo/pulls',
  asyncHandler(async (req, res) => {
    const token = await getUserToken(req.user._id, req.user);
    const result = await getPullRequests(token, req.params.owner, req.params.repo);
    res.json({ success: true, ...result });
  }),
);

router.get(
  '/repos/:owner/:repo/issues',
  asyncHandler(async (req, res) => {
    const token = await getUserToken(req.user._id, req.user);
    const result = await getIssues(token, req.params.owner, req.params.repo);
    res.json({ success: true, ...result });
  }),
);

router.get(
  '/repos/:owner/:repo/stats',
  asyncHandler(async (req, res) => {
    const token = await getUserToken(req.user._id, req.user);
    const result = await getRepoStats(token, req.params.owner, req.params.repo);
    res.json({ success: true, ...result });
  }),
);

export default router;
