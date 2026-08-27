import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Sidebar } from './components/Sidebar';
import { ChatWindow } from './components/ChatWindow';
import { useSocket } from './hooks/useSocket';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export const App = () => {
  // Theme state (check localStorage or system default)
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  // User auth states
  const [username, setUsername] = useState(() => {
    return localStorage.getItem('chat_username') || '';
  });
  const [avatar, setAvatar] = useState(() => {
    return localStorage.getItem('chat_avatar') || 'av1';
  });

  // Chat tracking states
  const [users, setUsers] = useState([]);
  const [activeChat, setActiveChat] = useState('general'); // 'general' or a username
  const [messages, setMessages] = useState([]);
  const [typingStates, setTypingStates] = useState({});

  // Sync theme to root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Socket.io Event Handlers
  const handleMessageReceived = (newMessage) => {
    // Determine if the message applies to the current screen
    const isGeneral = activeChat === 'general' && !newMessage.recipient;
    const isDM = activeChat !== 'general' && (
      (newMessage.sender === activeChat && newMessage.recipient === username) ||
      (newMessage.sender === username && newMessage.recipient === activeChat)
    );

    if (isGeneral || isDM) {
      setMessages(prev => {
        // Prevent duplicate loads
        if (prev.some(msg => msg._id === newMessage._id)) return prev;
        
        // Match avatar for message display
        const senderInfo = users.find(u => u.username === newMessage.sender);
        return [...prev, {
          ...newMessage,
          senderAvatar: senderInfo ? senderInfo.avatar : 'av1'
        }];
      });
    }
  };

  const handleUsersUpdated = (updatedUsers) => {
    setUsers(updatedUsers);
  };

  const handleUserTyping = ({ sender, recipient, isTyping }) => {
    if (recipient === 'general' && activeChat === 'general') {
      setTypingStates(prev => ({ ...prev, [sender]: isTyping }));
    } else if (recipient === username && activeChat === sender) {
      setTypingStates(prev => ({ ...prev, [sender]: isTyping }));
    }
  };

  const handleMessagesRead = ({ reader, sender }) => {
    // If the recipient marked our sent messages as read, update local message receipts
    if (reader === activeChat && sender === username) {
      setMessages(prev => prev.map(msg => 
        msg.sender === username && msg.recipient === reader ? { ...msg, status: 'read' } : msg
      ));
    }
  };

  // Instantiate WebSocket Connection
  const { isConnected, sendMessage, sendTyping, markRead } = useSocket(
    username,
    avatar,
    handleMessageReceived,
    handleUsersUpdated,
    handleUserTyping,
    handleMessagesRead
  );

  // Clear typing indicators when changing chat focus
  useEffect(() => {
    setTypingStates({});
  }, [activeChat]);

  // Load chat history on login, chat selection, or when user lists change (to match avatars)
  useEffect(() => {
    if (!username) return;

    const fetchHistory = async () => {
      try {
        const url = `${BACKEND_URL}/api/messages?sender=${username}&recipient=${activeChat}`;
        const res = await fetch(url);
        const data = await res.json();
        
        // Enrich messages with the sender's current avatar
        const enriched = data.map(msg => {
          const senderInfo = users.find(u => u.username === msg.sender);
          return {
            ...msg,
            senderAvatar: senderInfo ? senderInfo.avatar : 'av1'
          };
        });
        setMessages(enriched);
      } catch (err) {
        console.error('Failed to load chat history:', err);
      }
    };

    fetchHistory();
  }, [activeChat, username, users]);

  // Load active users list on login
  useEffect(() => {
    if (!username) return;

    const fetchUsers = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/users`);
        const data = await res.json();
        setUsers(data);
      } catch (err) {
        console.error('Failed to fetch initial users:', err);
      }
    };
    fetchUsers();
  }, [username]);

  // Login handler
  const handleLogin = (selectedUsername, selectedAvatar) => {
    setUsername(selectedUsername);
    setAvatar(selectedAvatar);
    localStorage.setItem('chat_username', selectedUsername);
    localStorage.setItem('chat_avatar', selectedAvatar);
  };

  // Logout handler
  const handleLogout = () => {
    setUsername('');
    setAvatar('av1');
    localStorage.removeItem('chat_username');
    localStorage.removeItem('chat_avatar');
    setUsers([]);
    setMessages([]);
  };

  const activeChatUser = users.find(u => u.username === activeChat);

  return (
    <div className="app-container">
      {!username ? (
        <Login onLogin={handleLogin} />
      ) : (
        <div className="chat-panel">
          <Sidebar
            currentUser={username}
            currentAvatar={avatar}
            theme={theme}
            toggleTheme={toggleTheme}
            users={users}
            activeChat={activeChat}
            setActiveChat={setActiveChat}
            typingStates={typingStates}
            isConnected={isConnected}
            onLogout={handleLogout}
          />
          
          <ChatWindow
            currentUser={username}
            activeChat={activeChat}
            activeChatUser={activeChatUser}
            messages={messages}
            onSendMessage={sendMessage}
            onSendTyping={sendTyping}
            onMarkRead={markRead}
            typingStates={typingStates}
          />
        </div>
      )}
    </div>
  );
};

export default App;
