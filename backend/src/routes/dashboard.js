import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate } from '../middleware/auth.js';
import { AppError } from '../utils/AppError.js';
import Report from '../models/Report.js';
import Note from '../models/Note.js';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import Activity from '../models/Activity.js';
import { mockActivities, mockTeamMembers, mockAIInsights } from '../data/mockData.js';
import { isDatabaseConnected } from '../utils/dbState.js';
import {
  getInMemoryStats,
  listInMemoryActivities,
  listInMemoryReports,
  getInMemoryReport,
  deleteInMemoryReport,
  listInMemoryNotes,
  createInMemoryNote,
  updateInMemoryNote,
  deleteInMemoryNote,
  listInMemoryTasks,
  createInMemoryTask,
  updateInMemoryTask,
  deleteInMemoryTask,
  listInMemoryNotifications,
  markInMemoryNotificationRead,
  markAllInMemoryNotificationsRead,
} from '../data/inMemoryStore.js';

const router = Router();

router.use(authenticate);

// Dashboard
router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const inMemory = getInMemoryStats(req.user._id);
      res.json({
        success: true,
        data: {
          repositoryHealth: 92,
          aiInsights: mockAIInsights.length,
          prVelocity: '3.2x',
          weeklyFocus: 74,
          riskPosture: 'Low',
          warnings: 2,
          reportCount: inMemory.reportCount,
          activeTasks: inMemory.activeTasks,
          noteCount: inMemory.noteCount,
          unreadNotifications: inMemory.unreadNotifications,
          connectedRepos: 12,
        },
        mock: true,
      });
      return;
    }

    const [reportCount, taskCount, noteCount, unreadNotifications] = await Promise.all([
      Report.countDocuments({ userId: req.user._id }),
      Task.countDocuments({ userId: req.user._id, status: { $ne: 'done' } }),
      Note.countDocuments({ userId: req.user._id }),
      Notification.countDocuments({ userId: req.user._id, read: false }),
    ]);

    res.json({
      success: true,
      data: {
        repositoryHealth: 92,
        aiInsights: mockAIInsights.length,
        prVelocity: '3.2x',
        weeklyFocus: 74,
        riskPosture: 'Low',
        warnings: 2,
        reportCount,
        activeTasks: taskCount,
        noteCount,
        unreadNotifications,
        connectedRepos: 12,
      },
    });
  }),
);

router.get(
  '/activity',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      res.json({ success: true, data: listInMemoryActivities(req.user._id), mock: true });
      return;
    }

    const activities = await Activity.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    res.json({
      success: true,
      data: activities.length > 0 ? activities : mockActivities,
      mock: activities.length === 0,
    });
  }),
);

router.get(
  '/insights',
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: mockAIInsights, mock: true });
  }),
);

// Reports
router.get(
  '/reports',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      res.json({ success: true, data: listInMemoryReports(req.user._id), mock: true });
      return;
    }

    const reports = await Report.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: reports });
  }),
);

router.get(
  '/reports/:id',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const report = getInMemoryReport(req.user._id, req.params.id);
      if (!report) throw new AppError('Report not found', 404);
      res.json({ success: true, data: report, mock: true });
      return;
    }

    const report = await Report.findOne({ _id: req.params.id, userId: req.user._id });
    if (!report) throw new AppError('Report not found', 404);
    res.json({ success: true, data: report });
  }),
);

router.delete(
  '/reports/:id',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const report = deleteInMemoryReport(req.user._id, req.params.id);
      if (!report) throw new AppError('Report not found', 404);
      res.json({ success: true, message: 'Report deleted', mock: true });
      return;
    }

    const report = await Report.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!report) throw new AppError('Report not found', 404);
    res.json({ success: true, message: 'Report deleted' });
  }),
);

// Notes
const noteSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().max(50000).optional(),
  tags: z.array(z.string()).optional(),
  isPinned: z.boolean().optional(),
});

router.get(
  '/notes',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      res.json({ success: true, data: listInMemoryNotes(req.user._id), mock: true });
      return;
    }

    const notes = await Note.find({ userId: req.user._id }).sort({ isPinned: -1, updatedAt: -1 }).lean();
    res.json({ success: true, data: notes });
  }),
);

router.post(
  '/notes',
  asyncHandler(async (req, res) => {
    const parsed = noteSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);

    if (!isDatabaseConnected()) {
      const note = createInMemoryNote(req.user._id, parsed.data);
      res.status(201).json({ success: true, data: note, mock: true });
      return;
    }

    const note = await Note.create({ ...parsed.data, userId: req.user._id });
    res.status(201).json({ success: true, data: note });
  }),
);

router.put(
  '/notes/:id',
  asyncHandler(async (req, res) => {
    const parsed = noteSchema.partial().safeParse(req.body);
    if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);

    if (!isDatabaseConnected()) {
      const note = updateInMemoryNote(req.user._id, req.params.id, parsed.data);
      if (!note) throw new AppError('Note not found', 404);
      res.json({ success: true, data: note, mock: true });
      return;
    }

    const note = await Note.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      parsed.data,
      { new: true },
    );
    if (!note) throw new AppError('Note not found', 404);
    res.json({ success: true, data: note });
  }),
);

router.delete(
  '/notes/:id',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const note = deleteInMemoryNote(req.user._id, req.params.id);
      if (!note) throw new AppError('Note not found', 404);
      res.json({ success: true, message: 'Note deleted', mock: true });
      return;
    }

    const note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!note) throw new AppError('Note not found', 404);
    res.json({ success: true, message: 'Note deleted' });
  }),
);

// Tasks
const taskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(['todo', 'in_progress', 'done']).optional(),
  priority: z.enum(['low', 'medium', 'high']).optional(),
  dueDate: z.string().datetime().optional(),
  tags: z.array(z.string()).optional(),
});

router.get(
  '/tasks',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      res.json({ success: true, data: listInMemoryTasks(req.user._id), mock: true });
      return;
    }

    const tasks = await Task.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: tasks });
  }),
);

router.post(
  '/tasks',
  asyncHandler(async (req, res) => {
    const parsed = taskSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);

    if (!isDatabaseConnected()) {
      const task = createInMemoryTask(req.user._id, parsed.data);
      res.status(201).json({ success: true, data: task, mock: true });
      return;
    }

    const task = await Task.create({ ...parsed.data, userId: req.user._id });
    res.status(201).json({ success: true, data: task });
  }),
);

router.put(
  '/tasks/:id',
  asyncHandler(async (req, res) => {
    const parsed = taskSchema.partial().safeParse(req.body);
    if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400);

    if (!isDatabaseConnected()) {
      const task = updateInMemoryTask(req.user._id, req.params.id, parsed.data);
      if (!task) throw new AppError('Task not found', 404);
      res.json({ success: true, data: task, mock: true });
      return;
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      parsed.data,
      { new: true },
    );
    if (!task) throw new AppError('Task not found', 404);
    res.json({ success: true, data: task });
  }),
);

router.delete(
  '/tasks/:id',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const task = deleteInMemoryTask(req.user._id, req.params.id);
      if (!task) throw new AppError('Task not found', 404);
      res.json({ success: true, message: 'Task deleted', mock: true });
      return;
    }

    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!task) throw new AppError('Task not found', 404);
    res.json({ success: true, message: 'Task deleted' });
  }),
);

// Notifications
router.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      res.json({ success: true, data: listInMemoryNotifications(req.user._id), mock: true });
      return;
    }

    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json({
      success: true,
      data: notifications.length > 0 ? notifications : mockNotifications,
      mock: notifications.length === 0,
    });
  }),
);

router.patch(
  '/notifications/:id/read',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      const notification = markInMemoryNotificationRead(req.user._id, req.params.id);
      if (!notification) throw new AppError('Notification not found', 404);
      res.json({ success: true, data: notification, mock: true });
      return;
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { read: true },
      { new: true },
    );
    if (!notification) throw new AppError('Notification not found', 404);
    res.json({ success: true, data: notification });
  }),
);

router.patch(
  '/notifications/read-all',
  asyncHandler(async (req, res) => {
    if (!isDatabaseConnected()) {
      markAllInMemoryNotificationsRead(req.user._id);
      res.json({ success: true, message: 'All notifications marked as read', mock: true });
      return;
    }

    await Notification.updateMany({ userId: req.user._id, read: false }, { read: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  }),
);

// Team
router.get(
  '/team',
  asyncHandler(async (_req, res) => {
    res.json({ success: true, data: mockTeamMembers, mock: true });
  }),
);

export default router;
