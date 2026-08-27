import React, { useState } from 'react';

// A set of beautiful CSS-gradient avatars
export const AVATARS = [
  { id: 'av1', style: { background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' } },
  { id: 'av2', style: { background: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%)' } },
  { id: 'av3', style: { background: 'linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%)' } },
  { id: 'av4', style: { background: 'linear-gradient(135deg, #2af598 0%, #009efd 100%)' } },
  { id: 'av5', style: { background: 'linear-gradient(to right, #ff0844 0%, #ffb199 100%)' } },
  { id: 'av6', style: { background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' } },
  { id: 'av7', style: { background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' } },
  { id: 'av8', style: { background: 'linear-gradient(135deg, #38f9d7 0%, #43e97b 100%)' } },
];

export const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0].id);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please choose a username');
      return;
    }
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    if (username.trim().toLowerCase() === 'general') {
      setError('"general" is a reserved keyword');
      return;
    }
    setError('');
    onLogin(username.trim(), selectedAvatar);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h1 className="login-title">VibeChat</h1>
        <p className="login-subtitle">Connect instantly. Chat in real time.</p>
        
        <form onSubmit={handleSubmit}>
          <div className="avatar-grid">
            {AVATARS.map((av) => (
              <div
                key={av.id}
                className={`avatar-option ${selectedAvatar === av.id ? 'selected' : ''}`}
                style={av.style}
                onClick={() => setSelectedAvatar(av.id)}
              />
            ))}
          </div>

          <input
            type="text"
            className="login-input"
            placeholder="Enter your username..."
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
              setError('');
            }}
            maxLength={15}
          />

          {error && <p style={{ color: 'var(--danger)', fontSize: '0.85rem', marginBottom: '1rem', marginTop: '-0.75rem', textAlign: 'left' }}>{error}</p>}

          <button type="submit" className="login-btn">
            Join Chat
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
