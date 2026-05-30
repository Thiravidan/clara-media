import { io } from 'socket.io-client';
import { store } from '../store';

let socket = null;

export const getSocket = () => {
  const token = store.getState().auth.accessToken;
  if (!token) return null;
  if (socket?.connected) return socket;
  socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
    auth: { token },
    transports: ['websocket'],
  });
  return socket;
};

export const disconnectSocket = () => {
  socket?.disconnect();
  socket = null;
};
