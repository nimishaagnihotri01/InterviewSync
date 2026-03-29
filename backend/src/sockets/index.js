import http from 'http';

import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';

import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { bindSocketServer } from '../services/notificationService.js';
import { isAllowedOrigin } from '../utils/isAllowedOrigin.js';
import { registerInterviewSocket } from './interviewSocket.js';
import { addSocketForUser, removeSocketForUser } from './socketRegistry.js';

export const initSocketServer = (server) => {
  if (!(server instanceof http.Server)) {
    throw new Error('Socket server requires an http.Server instance');
  }

  const io = new Server(server, {
    cors: {
      origin(origin, callback) {
        if (isAllowedOrigin(origin, env.clientUrl, env.nodeEnv)) {
          callback(null, true);
          return;
        }

        callback(new Error(`Origin not allowed by Socket.io CORS: ${origin}`));
      },
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (!token) {
        return next(new Error('Authentication token missing'));
      }

      const decoded = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(decoded.sub).select('-password -refreshTokenHash');

      if (!user) {
        return next(new Error('Invalid user'));
      }

      socket.data.user = user;
      return next();
    } catch {
      return next(new Error('Socket authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    addSocketForUser(socket.data.user._id.toString(), socket.id);
    registerInterviewSocket(io, socket);

    socket.on('disconnect', async () => {
      removeSocketForUser(socket.data.user._id.toString(), socket.id);
    });
  });

  bindSocketServer(io);
  return io;
};
