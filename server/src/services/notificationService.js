import { Notification } from '../models/index.js';

export const notifyUser = async ({ userId, title, message, transaction }) => {
  if (!userId) return null;
  return Notification.create({ userId, title, message }, { transaction });
};

export const notifyUsers = async ({ userIds, title, message, transaction }) => {
  const rows = [...new Set(userIds.filter(Boolean))].map((userId) => ({ userId, title, message }));
  if (!rows.length) return [];
  return Notification.bulkCreate(rows, { transaction });
};
