import { randomUUID } from 'node:crypto';
import { mockActivities, mockNotifications } from './mockData.js';

const store = new Map();

function toUserKey(userId) {
  return String(userId);
}

function createBucket() {
  return {
    reports: [],
    notes: [],
    tasks: [],
    activities: [],
    notifications: mockNotifications.map((notification) => ({
      _id: randomUUID(),
      ...notification,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })),
  };
}

function getBucket(userId) {
  const key = toUserKey(userId);
  if (!store.has(key)) {
    store.set(key, createBucket());
  }
  return store.get(key);
}

function byCreatedDesc(a, b) {
  return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
}

export function listInMemoryReports(userId) {
  return [...getBucket(userId).reports].sort(byCreatedDesc);
}

export function getInMemoryReport(userId, reportId) {
  return getBucket(userId).reports.find((report) => report._id === reportId) || null;
}

export function createInMemoryReport(userId, payload) {
  const now = new Date().toISOString();
  const report = {
    _id: randomUUID(),
    userId: toUserKey(userId),
    type: payload.type,
    title: payload.title,
    content: payload.content,
    repository: payload.repository || null,
    status: payload.status || 'saved',
    createdAt: now,
    updatedAt: now,
  };

  getBucket(userId).reports.unshift(report);
  return report;
}

export function deleteInMemoryReport(userId, reportId) {
  const bucket = getBucket(userId);
  const index = bucket.reports.findIndex((report) => report._id === reportId);
  if (index === -1) return null;
  const [deleted] = bucket.reports.splice(index, 1);
  return deleted;
}

export function listInMemoryNotes(userId) {
  return [...getBucket(userId).notes].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function createInMemoryNote(userId, payload) {
  const now = new Date().toISOString();
  const note = {
    _id: randomUUID(),
    userId: toUserKey(userId),
    title: payload.title,
    content: payload.content || '',
    tags: payload.tags || [],
    isPinned: Boolean(payload.isPinned),
    createdAt: now,
    updatedAt: now,
  };

  getBucket(userId).notes.push(note);
  return note;
}

export function updateInMemoryNote(userId, noteId, payload) {
  const bucket = getBucket(userId);
  const note = bucket.notes.find((item) => item._id === noteId);
  if (!note) return null;

  Object.assign(note, payload, { updatedAt: new Date().toISOString() });
  return note;
}

export function deleteInMemoryNote(userId, noteId) {
  const bucket = getBucket(userId);
  const index = bucket.notes.findIndex((note) => note._id === noteId);
  if (index === -1) return null;
  const [deleted] = bucket.notes.splice(index, 1);
  return deleted;
}

export function listInMemoryTasks(userId) {
  return [...getBucket(userId).tasks].sort(byCreatedDesc);
}

export function createInMemoryTask(userId, payload) {
  const now = new Date().toISOString();
  const task = {
    _id: randomUUID(),
    userId: toUserKey(userId),
    title: payload.title,
    description: payload.description || '',
    status: payload.status || 'todo',
    priority: payload.priority || 'medium',
    dueDate: payload.dueDate || null,
    tags: payload.tags || [],
    createdAt: now,
    updatedAt: now,
  };

  getBucket(userId).tasks.push(task);
  return task;
}

export function updateInMemoryTask(userId, taskId, payload) {
  const bucket = getBucket(userId);
  const task = bucket.tasks.find((item) => item._id === taskId);
  if (!task) return null;

  Object.assign(task, payload, { updatedAt: new Date().toISOString() });
  return task;
}

export function deleteInMemoryTask(userId, taskId) {
  const bucket = getBucket(userId);
  const index = bucket.tasks.findIndex((task) => task._id === taskId);
  if (index === -1) return null;
  const [deleted] = bucket.tasks.splice(index, 1);
  return deleted;
}

export function listInMemoryActivities(userId) {
  const bucket = getBucket(userId);
  if (bucket.activities.length === 0) {
    return mockActivities.map((activity) => ({
      _id: randomUUID(),
      ...activity,
      createdAt: activity.timestamp || new Date().toISOString(),
    }));
  }
  return [...bucket.activities].sort(byCreatedDesc).slice(0, 20);
}

export function addInMemoryActivity(userId, payload) {
  const activity = {
    _id: randomUUID(),
    userId: toUserKey(userId),
    type: payload.type,
    title: payload.title,
    detail: payload.detail,
    timestamp: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  getBucket(userId).activities.unshift(activity);
  return activity;
}

export function listInMemoryNotifications(userId) {
  return [...getBucket(userId).notifications].sort(byCreatedDesc);
}

export function markInMemoryNotificationRead(userId, notificationId) {
  const bucket = getBucket(userId);
  const notification = bucket.notifications.find((item) => item._id === notificationId);
  if (!notification) return null;
  notification.read = true;
  notification.updatedAt = new Date().toISOString();
  return notification;
}

export function markAllInMemoryNotificationsRead(userId) {
  const bucket = getBucket(userId);
  const now = new Date().toISOString();
  bucket.notifications.forEach((notification) => {
    notification.read = true;
    notification.updatedAt = now;
  });
}

export function getInMemoryStats(userId) {
  const bucket = getBucket(userId);
  const unreadNotifications = bucket.notifications.filter((notification) => !notification.read).length;
  const activeTasks = bucket.tasks.filter((task) => task.status !== 'done').length;

  return {
    reportCount: bucket.reports.length,
    noteCount: bucket.notes.length,
    activeTasks,
    unreadNotifications,
  };
}
