import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const PUBLIC_DEMO_TOKEN_PREFIX = 'public-demo-';

function parseDemoUsername() {
  try {
    const raw = localStorage.getItem('ada_public_demo_state_v1');
    if (!raw) return 'demo-user';
    const parsed = JSON.parse(raw);
    return parsed?.user?.username || 'demo-user';
  } catch {
    return 'demo-user';
  }
}

export function useSocket(token) {
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activities, setActivities] = useState([]);
  const isPublicDemo = typeof token === 'string' && token.startsWith(PUBLIC_DEMO_TOKEN_PREFIX);

  useEffect(() => {
    if (!token) return;

    if (isPublicDemo) {
      const username = parseDemoUsername();
      setConnected(true);
      setOnlineUsers([{ id: 'demo-user', username, status: 'online' }]);
      return () => {
        setConnected(false);
      };
    }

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
  }, [token, isPublicDemo]);

  const sendMessage = useCallback((content, room = 'general') => {
    if (isPublicDemo) {
      setMessages((prev) => [
        ...prev,
        {
          id: `demo-msg-${Date.now()}`,
          userId: 'demo-user',
          username: parseDemoUsername(),
          content,
          room,
          createdAt: new Date().toISOString(),
        },
      ]);
      return;
    }
    socketRef.current?.emit('chat:message', { content, room });
  }, [isPublicDemo]);

  const emitActivity = useCallback((data) => {
    if (isPublicDemo) {
      setActivities((prev) => [
        {
          id: `demo-act-${Date.now()}`,
          userId: 'demo-user',
          username: parseDemoUsername(),
          type: data.type,
          title: data.title,
          detail: data.detail,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 20));
      return;
    }
    socketRef.current?.emit('activity:emit', data);
  }, [isPublicDemo]);

  const setStatus = useCallback((status) => {
    if (isPublicDemo) {
      const username = parseDemoUsername();
      setOnlineUsers([{ id: 'demo-user', username, status }]);
      return;
    }
    socketRef.current?.emit('presence:status', status);
  }, [isPublicDemo]);

  return { connected, onlineUsers, messages, activities, sendMessage, emitActivity, setStatus };
}
