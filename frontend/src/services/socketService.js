import { io } from 'socket.io-client';

let socket;

export const connectSocket = (token) => {
  const socketUrl = import.meta.env.VITE_SOCKET_URL || window.location.origin;

  if (socket) {
    socket.auth = {
      token,
    };

    if (!socket.connected) {
      socket.connect();
    }

    return socket;
  }

  socket = io(socketUrl, {
    auth: {
      token,
    },
    reconnection: true,
    reconnectionAttempts: 10,
    timeout: 20000,
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
