import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

import { connectSocket, disconnectSocket } from '../services/socketService';

export const useSocket = () => {
  const token = useSelector((state) => state.auth.tokens?.accessToken);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!token) {
      disconnectSocket();
      setSocket(null);
      return undefined;
    }

    const nextSocket = connectSocket(token);
    setSocket(nextSocket);

    return () => {
      disconnectSocket();
    };
  }, [token]);

  return socket;
};
