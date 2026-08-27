import React, { useState, useEffect, useRef } from 'react';
import { AVATARS } from './Login';

const POPULAR_EMOJIS = ['😊', '😂', '❤️', '👍', '🔥', '🎉', '💡', '✨', '👏', '😮', '😢', '💯'];

export const ChatWindow = ({ 
  currentUser, 
  activeChat, 
  activeChatUser, 
  messages, 
  onSendMessage, 
  onSendTyping,
  onMarkRead,
  typingStates
}) => {
  const [inputText, setInputText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  // Auto-scroll to the bottom of the feed
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mark incoming messages as read when active chat changes or messages load
  useEffect(() => {
    if (activeChat && activeChat !== 'general') {
      onMarkRead(activeChat);
    }
  }, [activeChat, messages.length]);

  // Handle input typing events
  const handleInputChange = (e) => {
    setInputText(e.target.value);

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      onSendTyping(true, activeChat);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      onSendTyping(false, activeChat);
    }, 1500);
  };

  // Submit new message
  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    onSendMessage(inputText.trim(), activeChat);
    setInputText('');

    // Clear typing timeout and emit stop typing
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    isTypingRef.current = false;
    onSendTyping(false, activeChat);
  };

  const handleEmojiClick = (emoji) => {
    setInputText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Format date helper
  const formatTime = (dateString) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  // Identify who we are chatting with
  const isGeneral = activeChat === 'general';
  const chatTitle = isGeneral ? 'General Room' : activeChat;
  const isTargetTyping = typingStates[activeChat];
  
  // Find avatar gradient
  const chatAvatar = isGeneral 
    ? { style: { background: 'linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)' } }
    : (activeChatUser ? (AVATARS.find(av => av.id === activeChatUser.avatar) || AVATARS[0]) : AVATARS[0]);

  return (
    <div className="chat-window">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="chat-header-avatar" style={{ ...chatAvatar.style, width: '40px', height: '40px', borderRadius: '50%' }} />
          <div>
            <div className="chat-header-title">{chatTitle}</div>
            <div className={`chat-header-status ${(!isGeneral && activeChatUser?.isOnline) ? 'online' : ''}`}>
              {isGeneral ? 'Broadcast channel' : (activeChatUser?.isOnline ? 'Online' : 'Offline')}
            </div>
          </div>
        </div>
        
        {/* Typing indicators */}
        {isTargetTyping && (
          <div className="typing-indicator">
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
            <span className="typing-text">{activeChat} is typing...</span>
          </div>
        )}
      </div>

      {/* Messages Feed */}
      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty-state">
            <div className="empty-icon">💬</div>
            <div className="empty-title">No messages yet</div>
            <p className="empty-subtitle">Say hello to start the conversation in {chatTitle}!</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isSelf = msg.sender === currentUser;
            const senderAvatar = AVATARS.find(av => av.id === msg.senderAvatar) || AVATARS[0];
            
            return (
              <div key={msg._id || index} className={`message-row ${isSelf ? 'self' : 'other'}`}>
                {/* Show avatar next to bubbles */}
                {!isSelf && (
                  <div className="message-avatar" style={{ ...senderAvatar.style, width: '32px', height: '32px', borderRadius: '50%' }} />
                )}
                
                <div className="message-bubble-wrapper">
                  {isGeneral && !isSelf && (
                    <span className="message-sender-name">{msg.sender}</span>
                  )}
                  
                  <div className="message-bubble">
                    <div className="message-content">{msg.content}</div>
                    
                    <div className="message-meta">
                      <span>{formatTime(msg.timestamp || msg.createdAt)}</span>
                      {isSelf && !isGeneral && (
                        <span className={`read-receipt ${msg.status === 'read' ? 'read' : ''}`}>
                          {msg.status === 'read' ? '✓✓' : '✓'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="chat-input-bar">
        <div className="chat-input-wrapper">
          <input
            type="text"
            className="message-input"
            placeholder={`Message ${chatTitle}...`}
            value={inputText}
            onChange={handleInputChange}
          />
          <button 
            type="button" 
            className="emoji-btn"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          >
            😊
          </button>
          
          {/* Quick Emoji Overlay */}
          {showEmojiPicker && (
            <div style={{
              position: 'absolute',
              bottom: '50px',
              right: '10px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '0.5rem',
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '0.35rem',
              boxShadow: 'var(--shadow-lg)',
              zIndex: 10
            }}>
              {POPULAR_EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '1.25rem',
                    cursor: 'pointer',
                    padding: '0.2rem',
                    borderRadius: '4px',
                    transition: 'background 0.1s'
                  }}
                  onClick={() => handleEmojiClick(emoji)}
                  onMouseOver={(e) => e.target.style.background = 'var(--primary-light)'}
                  onMouseOut={(e) => e.target.style.background = 'none'}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
        
        <button type="submit" className="send-btn" disabled={!inputText.trim()}>
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
