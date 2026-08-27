import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, User, Message } from './database.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // In development, allow all origins
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Track connected users: username -> Set of socket.ids
const userSockets = new Map();

// Helper to broadcast messages
const saveAndBroadcastMessage = async (sender, recipient, content) => {
  const messageRecipient = (recipient === 'general' || !recipient) ? null : recipient;
  
  const newMessage = new Message({
    sender,
    recipient: messageRecipient,
    content,
    status: 'sent',
    timestamp: new Date()
  });

  await newMessage.save();

  // Broadcast message using Socket.io
  if (!messageRecipient) {
    // Broadcast to everyone in General chat
    io.emit('receive_message', newMessage);
  } else {
    // Private Message: Send to recipient
    const recipientIds = userSockets.get(messageRecipient);
    if (recipientIds) {
      recipientIds.forEach(socketId => {
        io.to(socketId).emit('receive_message', newMessage);
      });
    }
    // Send to sender's other sockets (if open in multiple tabs)
    const senderIds = userSockets.get(sender);
    if (senderIds) {
      senderIds.forEach(socketId => {
        io.to(socketId).emit('receive_message', newMessage);
      });
    }
  }

  return newMessage;
};

// REST REST APIs
// 1. Fetch chat history
app.get('/api/messages', async (req, res) => {
  try {
    const { sender, recipient } = req.query;

    let query = {};
    if (!recipient || recipient === 'general') {
      // General chat history
      query = { recipient: null };
    } else {
      // Direct message history between sender and recipient
      query = {
        $or: [
          { sender: sender, recipient: recipient },
          { sender: recipient, recipient: sender }
        ]
      };
    }

    const messages = await Message.find(query).sort({ timestamp: 1 }).limit(100);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages', details: error.message });
  }
});

// 2. Send message via HTTP API
app.post('/api/messages', async (req, res) => {
  try {
    const { sender, recipient, content } = req.body;
    if (!sender || !content) {
      return res.status(400).json({ error: 'Sender and content are required' });
    }

    const message = await saveAndBroadcastMessage(sender, recipient, content);
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message', details: error.message });
  }
});

// 3. Get active users list
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}).sort({ isOnline: -1, username: 1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users', details: error.message });
  }
});

// Socket.io Handlers
io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Handle user joining/authenticating
  socket.on('join', async ({ username, avatar }) => {
    if (!username) return;
    
    socket.username = username;
    
    if (!userSockets.has(username)) {
      userSockets.set(username, new Set());
    }
    userSockets.get(username).add(socket.id);

    try {
      // Create or update user in database
      await User.findOneAndUpdate(
        { username },
        { avatar, isOnline: true, lastSeen: new Date() },
        { upsert: true, new: true }
      );

      console.log(`User joined: ${username} (Socket: ${socket.id})`);

      // Broadcast list of all users to all clients
      const allUsers = await User.find({}).sort({ isOnline: -1, username: 1 });
      io.emit('update_users', allUsers);
    } catch (err) {
      console.error('Error on join event:', err);
    }
  });

  // Handle real-time messaging
  socket.on('send_message', async ({ sender, recipient, content }) => {
    try {
      await saveAndBroadcastMessage(sender, recipient, content);
    } catch (err) {
      console.error('Error sending socket message:', err);
      socket.emit('error', { message: 'Message delivery failed' });
    }
  });

  // Handle typing state
  socket.on('typing', ({ sender, recipient, isTyping }) => {
    const targetRecipient = (recipient === 'general' || !recipient) ? null : recipient;

    if (!targetRecipient) {
      // Broadcast typing to everyone in general room except the sender
      socket.broadcast.emit('user_typing', { sender, recipient: 'general', isTyping });
    } else {
      // Send private typing event to the recipient only
      const recipientIds = userSockets.get(targetRecipient);
      if (recipientIds) {
        recipientIds.forEach(socketId => {
          io.to(socketId).emit('user_typing', { sender, recipient: targetRecipient, isTyping });
        });
      }
    }
  });

  // Handle marking messages as read
  socket.on('mark_read', async ({ sender, recipient }) => {
    try {
      // Mark messages where sender is 'sender' and recipient is 'recipient' (current user) as read
      await Message.updateMany(
        { sender, recipient, status: { $ne: 'read' } },
        { $set: { status: 'read' } }
      );

      // Emit read confirmation back to the sender
      const senderIds = userSockets.get(sender);
      if (senderIds) {
        senderIds.forEach(socketId => {
          io.to(socketId).emit('messages_read', { reader: recipient, sender });
        });
      }
    } catch (err) {
      console.error('Error marking messages read:', err);
    }
  });

  // Handle disconnect
  socket.on('disconnect', async () => {
    console.log(`Socket disconnected: ${socket.id}`);
    const username = socket.username;
    
    if (username) {
      const socketSet = userSockets.get(username);
      if (socketSet) {
        socketSet.delete(socket.id);
        
        // Only mark user as offline if they have no active sockets left
        if (socketSet.size === 0) {
          userSockets.delete(username);
          try {
            await User.findOneAndUpdate(
              { username },
              { isOnline: false, lastSeen: new Date() }
            );
            console.log(`User offline: ${username}`);
          } catch (err) {
            console.error('Error on user disconnect update:', err);
          }
        }
      }

      try {
        // Broadcast the updated list of users
        const allUsers = await User.find({}).sort({ isOnline: -1, username: 1 });
        io.emit('update_users', allUsers);
      } catch (err) {
        console.error('Error sending disconnect user update:', err);
      }
    }
  });
});

// Connect to DB and start HTTP server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
