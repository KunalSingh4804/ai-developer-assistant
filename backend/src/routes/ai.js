import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../utils/AppError.js';
import Report from '../models/Report.js';
import Activity from '../models/Activity.js';
import * as gemini from '../services/geminiService.js';
import { isDatabaseConnected } from '../utils/dbState.js';
import { createInMemoryReport, addInMemoryActivity } from '../data/inMemoryStore.js';

const router = Router();

router.use(authenticate);

const aiRequestSchema = z.object({
  code: z.string().min(1, 'Code is required').max(50000),
  context: z.string().max(1000).optional(),
  repository: z.string().optional(),
  title: z.string().optional(),
});

const prSummarySchema = z.object({
  title: z.string().min(1),
  author: z.string().optional(),
  description: z.string().optional(),
  additions: z.number().optional(),
  deletions: z.number().optional(),
  filesChanged: z.number().optional(),
  repository: z.string().optional(),
});

async function saveReport(userId, type, title, content, repository) {
  if (!isDatabaseConnected()) {
    const report = createInMemoryReport(userId, {
      type,
      title,
      content,
      repository,
      status: 'saved',
    });

    addInMemoryActivity(userId, {
      type: `ai_${type}`,
      title: `AI ${type.replace('_', ' ')} completed`,
      detail: title,
    });

    return report;
  }

  const report = await Report.create({
    userId,
    type,
    title,
    content,
    repository,
    status: 'saved',
  });

  await Activity.create({
    userId,
    type: `ai_${type}`,
    title: `AI ${type.replace('_', ' ')} completed`,
    detail: title,
  });

  return report;
}

router.post(
  '/analyze',
  asyncHandler(async (req, res) => {
    const parsed = aiRequestSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);

    const { code, context, repository, title } = parsed.data;
    const content = await gemini.analyzeCode(code, context);

    const report = await saveReport(
      req.user._id,
      'code_analysis',
      title || 'Code Analysis Report',
      content,
      repository,
    );

    res.json({ success: true, report, mock: !process.env.GEMINI_API_KEY });
  }),
);

router.post(
  '/review',
  asyncHandler(async (req, res) => {
    const parsed = aiRequestSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);

    const { code, context, repository, title } = parsed.data;
    const content = await gemini.reviewCode(code, context);

    const report = await saveReport(
      req.user._id,
      'code_review',
      title || 'Code Review Report',
      content,
      repository,
    );

    res.json({ success: true, report, mock: !process.env.GEMINI_API_KEY });
  }),
);

router.post(
  '/docs',
  asyncHandler(async (req, res) => {
    const parsed = aiRequestSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);

    const { code, context, repository, title } = parsed.data;
    const content = await gemini.generateDocumentation(code, context);

    const report = await saveReport(
      req.user._id,
      'documentation',
      title || 'Documentation',
      content,
      repository,
    );

    res.json({ success: true, report, mock: !process.env.GEMINI_API_KEY });
  }),
);

router.post(
  '/pr-summary',
  asyncHandler(async (req, res) => {
    const parsed = prSummarySchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);

    const content = await gemini.summarizePR(parsed.data);

    const report = await saveReport(
      req.user._id,
      'pr_summary',
      `PR Summary: ${parsed.data.title}`,
      content,
      parsed.data.repository,
    );

    res.json({ success: true, report, mock: !process.env.GEMINI_API_KEY });
  }),
);

export default router;
