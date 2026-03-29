const userSockets = new Map();

export const addSocketForUser = (userId, socketId) => {
  const existing = userSockets.get(userId) ?? new Set();
  existing.add(socketId);
  userSockets.set(userId, existing);
};

export const removeSocketForUser = (userId, socketId) => {
  const existing = userSockets.get(userId);

  if (!existing) {
    return;
  }

  existing.delete(socketId);

  if (!existing.size) {
    userSockets.delete(userId);
  }
};

export const getSocketsForUser = (userId) => [...(userSockets.get(userId) ?? [])];
