import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export function useSocket(token) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));

    socket.on('presence:update', (users) => setOnlineUsers(users));

    socket.on('chat:message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('activity:new', (activity) => {
      setActivities((prev) => [activity, ...prev].slice(0, 20));
    });

    return () => {
      socket.disconnect();
    };
  }, [token]);

  const sendMessage = useCallback((content, room = 'general') => {
    socketRef.current?.emit('chat:message', { content, room });
  }, []);

  const emitActivity = useCallback((data) => {
    socketRef.current?.emit('activity:emit', data);
  }, []);

  const setStatus = useCallback((status) => {
    socketRef.current?.emit('presence:status', status);
  }, []);

  return { connected, onlineUsers, messages, activities, sendMessage, emitActivity, setStatus };
}
