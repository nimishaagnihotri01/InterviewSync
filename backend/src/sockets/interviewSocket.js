import { Interview } from '../models/Interview.js';
import { InterviewSession } from '../models/InterviewSession.js';
import { Message } from '../models/Message.js';
import { AppError } from '../utils/AppError.js';
import {
  appendChatMessage,
  recordCodeSnapshot,
  recordParticipantJoin,
  recordParticipantLeave,
  recordScreenShareEvent,
  recordWhiteboardEvent,
} from '../services/sessionService.js';

const ensureInterviewAccess = async (roomId, user) => {
  const interview = await Interview.findOne({ roomId });

  if (!interview) {
    throw new AppError('Interview room not found', 404);
  }

  const canAccess =
    user.role === 'admin' ||
    interview.candidate.toString() === user._id.toString() ||
    interview.interviewer.toString() === user._id.toString() ||
    interview.scheduledBy.toString() === user._id.toString();

  if (!canAccess) {
    throw new AppError('You do not have access to this room', 403);
  }

  return interview;
};

const getRoomPresence = (io, roomId) => {
  const socketIds = io.sockets.adapter.rooms.get(roomId) ?? new Set();

  return [...socketIds]
    .map((socketId) => io.sockets.sockets.get(socketId))
    .filter(Boolean)
    .map((clientSocket) => ({
      socketId: clientSocket.id,
      userId: clientSocket.data.user._id,
      name: clientSocket.data.user.fullName,
      role: clientSocket.data.user.role,
    }));
};

export const registerInterviewSocket = (io, socket) => {
  socket.on('room:join', async ({ roomId }) => {
    try {
      const interview = await ensureInterviewAccess(roomId, socket.data.user);
      socket.join(roomId);
      socket.data.activeRoomId = roomId;

      await recordParticipantJoin(interview, socket.data.user);

      const [recentMessages, session] = await Promise.all([
        Message.find({ roomId })
          .sort({ createdAt: -1 })
          .limit(50)
          .populate('sender', 'firstName lastName role avatarUrl')
          .lean(),
        InterviewSession.findOne({ interview: interview._id }).lean(),
      ]);

      socket.emit('room:history', {
        messages: recentMessages.reverse(),
        latestCode:
          session?.codeSnapshots?.[session.codeSnapshots.length - 1] ?? {
            language: interview.languages?.[0] ?? 'javascript',
            content: interview.codingPrompt ?? '',
          },
      });

      io.to(roomId).emit('presence:update', getRoomPresence(io, roomId));
    } catch (error) {
      socket.emit('room:error', { message: error.message });
    }
  });

  socket.on('presence:sync', ({ roomId }) => {
    const activeRoomId = roomId || socket.data.activeRoomId;

    if (!activeRoomId) {
      return;
    }

    socket.emit('presence:update', getRoomPresence(io, activeRoomId));
  });

  socket.on('chat:typing', ({ roomId, isTyping }) => {
    socket.to(roomId).emit('chat:typing', {
      userId: socket.data.user._id,
      name: socket.data.user.fullName,
      isTyping,
    });
  });

  socket.on('chat:send', async ({ roomId, content }) => {
    try {
      const interview = await ensureInterviewAccess(roomId, socket.data.user);

      const message = await Message.create({
        interview: interview._id,
        roomId,
        sender: socket.data.user._id,
        content,
      });

      await appendChatMessage(interview._id, message._id);

      const populatedMessage = await Message.findById(message._id).populate(
        'sender',
        'firstName lastName role avatarUrl',
      );

      io.to(roomId).emit('chat:new', populatedMessage);
    } catch (error) {
      socket.emit('room:error', { message: error.message });
    }
  });

  socket.on('code:sync', async ({ roomId, language, content, selection }) => {
    try {
      const interview = await ensureInterviewAccess(roomId, socket.data.user);

      await recordCodeSnapshot({
        interviewId: interview._id,
        roomId,
        authorId: socket.data.user._id,
        language,
        content,
        event: {
          action: 'code_sync',
          selection,
        },
      });

      socket.to(roomId).emit('code:update', {
        language,
        content,
        selection,
        authorId: socket.data.user._id,
      });
    } catch (error) {
      socket.emit('room:error', { message: error.message });
    }
  });

  socket.on('whiteboard:draw', async ({ roomId, stroke }) => {
    try {
      const interview = await ensureInterviewAccess(roomId, socket.data.user);

      await recordWhiteboardEvent({
        interviewId: interview._id,
        roomId,
        payload: {
          action: 'draw',
          stroke,
          authorId: socket.data.user._id,
        },
      });

      socket.to(roomId).emit('whiteboard:draw', {
        stroke,
        authorId: socket.data.user._id,
      });
    } catch (error) {
      socket.emit('room:error', { message: error.message });
    }
  });

  socket.on('whiteboard:clear', async ({ roomId }) => {
    try {
      const interview = await ensureInterviewAccess(roomId, socket.data.user);

      await recordWhiteboardEvent({
        interviewId: interview._id,
        roomId,
        payload: {
          action: 'clear',
          authorId: socket.data.user._id,
        },
      });

      socket.to(roomId).emit('whiteboard:clear', {
        authorId: socket.data.user._id,
      });
    } catch (error) {
      socket.emit('room:error', { message: error.message });
    }
  });

  socket.on('webrtc:offer', ({ targetSocketId, sdp }) => {
    io.to(targetSocketId).emit('webrtc:offer', {
      sdp,
      senderSocketId: socket.id,
      sender: socket.data.user,
    });
  });

  socket.on('webrtc:answer', ({ targetSocketId, sdp }) => {
    io.to(targetSocketId).emit('webrtc:answer', {
      sdp,
      senderSocketId: socket.id,
    });
  });

  socket.on('webrtc:ice-candidate', ({ targetSocketId, candidate }) => {
    io.to(targetSocketId).emit('webrtc:ice-candidate', {
      candidate,
      senderSocketId: socket.id,
    });
  });

  socket.on('screen-share:toggle', async ({ roomId, enabled }) => {
    try {
      const interview = await ensureInterviewAccess(roomId, socket.data.user);

      await recordScreenShareEvent({
        interviewId: interview._id,
        roomId,
        payload: {
          enabled,
          authorId: socket.data.user._id,
        },
      });

      socket.to(roomId).emit('screen-share:toggle', {
        enabled,
        authorId: socket.data.user._id,
      });
    } catch (error) {
      socket.emit('room:error', { message: error.message });
    }
  });

  socket.on('timer:sync', ({ roomId, remainingSeconds }) => {
    socket.to(roomId).emit('timer:update', { remainingSeconds });
  });

  socket.on('session:leave', async ({ roomId }) => {
    const interview = await Interview.findOne({ roomId });

    if (interview) {
      await recordParticipantLeave(interview, socket.data.user._id);
    }

    socket.leave(roomId);
    io.to(roomId).emit('presence:update', getRoomPresence(io, roomId));
  });
};
