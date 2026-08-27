import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SOCKET_SERVER_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const useSocket = (username, avatar, onMessageReceived, onUsersUpdated, onUserTyping, onMessagesRead) => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);

  const onMessageReceivedRef = useRef(onMessageReceived);
  const onUsersUpdatedRef = useRef(onUsersUpdated);
  const onUserTypingRef = useRef(onUserTyping);
  const onMessagesReadRef = useRef(onMessagesRead);

  // Keep callback refs up to date on each render
  useEffect(() => {
    onMessageReceivedRef.current = onMessageReceived;
    onUsersUpdatedRef.current = onUsersUpdated;
    onUserTypingRef.current = onUserTyping;
    onMessagesReadRef.current = onMessagesRead;
  }, [onMessageReceived, onUsersUpdated, onUserTyping, onMessagesRead]);

  useEffect(() => {
    if (!username) return;

    // Initialize socket connection
    const socket = io(SOCKET_SERVER_URL, {
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      setIsConnected(true);
      // Join room with username and avatar details
      socket.emit('join', { username, avatar });
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    // Register web socket listeners using callback refs
    socket.on('receive_message', (message) => {
      if (onMessageReceivedRef.current) onMessageReceivedRef.current(message);
    });

    socket.on('update_users', (users) => {
      if (onUsersUpdatedRef.current) onUsersUpdatedRef.current(users);
    });

    socket.on('user_typing', (data) => {
      if (onUserTypingRef.current) onUserTypingRef.current(data);
    });

    socket.on('messages_read', (data) => {
      if (onMessagesReadRef.current) onMessagesReadRef.current(data);
    });

    // Cleanup listeners and connection on component unmount
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [username, avatar]);

  const sendMessage = (content, recipient) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('send_message', {
        sender: username,
        recipient: recipient === 'general' ? null : recipient,
        content
      });
    }
  };

  const sendTyping = (isTyping, recipient) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('typing', {
        sender: username,
        recipient: recipient === 'general' ? null : recipient,
        isTyping
      });
    }
  };

  const markRead = (sender) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('mark_read', {
        sender,
        recipient: username
      });
    }
  };

  return { isConnected, sendMessage, sendTyping, markRead };
};
export default useSocket;
