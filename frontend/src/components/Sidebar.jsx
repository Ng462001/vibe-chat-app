import React, { useState } from 'react';
import { AVATARS } from './Login';

export const Sidebar = ({ 
  currentUser, 
  currentAvatar, 
  theme, 
  toggleTheme, 
  users, 
  activeChat, 
  setActiveChat,
  typingStates,
  isConnected,
  onLogout
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  // Get active avatar style
  const userAvatarObj = AVATARS.find(av => av.id === currentAvatar) || AVATARS[0];

  // Filter users based on search term (excluding current user)
  const filteredUsers = users.filter(user => 
    user.username.toLowerCase() !== currentUser.toLowerCase() &&
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="sidebar">
      {/* Sidebar Header with User Profile */}
      <div className="sidebar-header">
        <div className="user-profile">
          <div className="item-avatar" style={{ ...userAvatarObj.style, width: '42px', height: '42px', borderRadius: '50%' }} />
          <div className="user-info">
            <span className="user-name">{currentUser}</span>
            <span className={`user-tag ${isConnected ? 'online' : 'connecting'}`}>
              {isConnected ? 'online' : 'connecting...'}
            </span>
          </div>
        </div>
        
        <div className="header-actions" style={{ display: 'flex', gap: '0.25rem' }}>
          {/* Theme Toggle Button */}
          <button className="theme-btn" onClick={toggleTheme} title="Toggle Theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
          
          {/* Logout Button */}
          {onLogout && (
            <button className="logout-btn" onClick={onLogout} title="Log Out">
              🚪
            </button>
          )}
        </div>
      </div>

      {/* Sidebar Search Bar */}
      <div className="sidebar-search">
        <input
          type="text"
          className="search-input"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Sidebar Chats/Rooms List */}
      <div className="sidebar-list">
        <span className="list-section-title">Rooms</span>
        
        {/* Global Chat Room */}
        <div 
          className={`list-item ${activeChat === 'general' ? 'active' : ''}`}
          onClick={() => setActiveChat('general')}
        >
          <div className="item-avatar-wrapper">
            <div className="item-avatar" style={{ background: 'linear-gradient(135deg, #a5b4fc 0%, #6366f1 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
              #
            </div>
          </div>
          <div className="item-details user-name-list">
            <span className="item-name">General Room</span>
            <span className="item-subtext">Broadcast to everyone</span>
          </div>
        </div>

        <span className="list-section-title">Direct Messages</span>
        {filteredUsers.length === 0 ? (
          <div style={{ padding: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            No users found
          </div>
        ) : (
          filteredUsers.map((user) => {
            const userAvatar = AVATARS.find(av => av.id === user.avatar) || AVATARS[0];
            const isUserTyping = typingStates[user.username];
            
            return (
              <div 
                key={user.username}
                className={`list-item ${activeChat === user.username ? 'active' : ''}`}
                onClick={() => setActiveChat(user.username)}
              >
                <div className="item-avatar-wrapper">
                  <div className="item-avatar" style={userAvatar.style} />
                  <span className={`status-badge ${user.isOnline ? 'online' : 'offline'}`} />
                </div>
                
                <div className="item-details user-name-list">
                  <div className="item-name-row">
                    <span className="item-name">{user.username}</span>
                  </div>
                  <span className="item-subtext">
                    {isUserTyping ? 'typing...' : (user.isOnline ? 'online' : 'offline')}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Sidebar;
