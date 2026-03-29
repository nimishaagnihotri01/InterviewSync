import { Notification } from '../models/Notification.js';
import { getSocketsForUser } from '../sockets/socketRegistry.js';

let ioInstance = null;

export const bindSocketServer = (io) => {
  ioInstance = io;
};

export const createNotification = async ({
  userId,
  title,
  body,
  type = 'system',
  link = '',
  metadata = {},
}) => {
  const notification = await Notification.create({
    user: userId,
    title,
    body,
    type,
    link,
    metadata,
  });

  if (ioInstance) {
    const socketIds = getSocketsForUser(userId.toString());
    socketIds.forEach((socketId) => {
      ioInstance.to(socketId).emit('notification:new', notification);
    });
  }

  return notification;
};
