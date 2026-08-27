# 💬 VibeChat — Real-Time MERN Chat Application

![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.19-000000?logo=express&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-4.7-010101?logo=socketdotio&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8.3-47A248?logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

A modern, high-performance, real-time messaging application built with the **MERN** stack (MongoDB, Express, React, Node.js) and **Socket.io**. Featuring full bi-directional communication, private direct messaging, a general broadcast room, live typing indicators, read receipts, custom gradient avatars, and persistent dark/light mode.

---

## ✨ Features

- ⚡ **Instant Real-Time Messaging**: Real-time message broadcast and delivery powered by WebSocket via Socket.io.
- 🌐 **General Room & Private DMs**: Switch effortlessly between the public `# General Room` and private 1-on-1 Direct Messages.
- 🟢 **Live User Presence**: Track online/offline status in real time with active socket tracking per user.
- ⌨️ **Real-Time Typing Indicators**: Dynamic animated "typing..." status with automatic debouncing.
- ✓✓ **Read Receipts**: Visual status checkmarks (`✓` Sent, `✓✓` Read) updated automatically when active chat is focused.
- 🎨 **Curated Gradient Avatars**: Pick vibrant CSS-gradient avatar presets on login.
- 🌓 **Dark / Light Theme Toggle**: Sleek glassmorphic theme system with smooth CSS variable transitions and `localStorage` persistence.
- 😊 **Quick Emoji Picker**: Built-in popup for emojis to quickly react and message.
- 🔍 **User Search**: Instant client-side search filtering across active user lists.
- 💾 **Persistent Message & User History**: MongoDB persistence through Mongoose schemas and REST API history endpoints.
- 📱 **Responsive UI**: Clean flexbox/grid layout optimized for desktop, tablet, and mobile browsers.

---

## 🛠️ Tech Stack

### Frontend

- **React 19** — Component architecture & state management hooks (`useState`, `useEffect`, `useRef`).
- **Vite 8** — Fast bundler and development server.
- **Socket.io Client** — Real-time event subscription and emission.
- **Vanilla CSS3** — Custom design system with CSS custom properties (variables), glassmorphism, and responsive styling.

### Backend

- **Node.js (ES Modules)** — JavaScript runtime.
- **Express.js** — REST API routing and HTTP server middleware.
- **Socket.io** — WebSocket server for duplex communication and user room orchestration.
- **MongoDB & Mongoose 8** — NoSQL database and Object Data Modeling (ODM) for users and message storage.
- **dotenv & cors** — Configuration and Cross-Origin Resource Sharing handling.

---

## 📁 Project Structure

```text
ChatApp/
├── backend/
│   ├── database.js          # MongoDB connection & Mongoose Schemas (User, Message)
│   ├── package.json         # Backend dependencies and scripts
│   ├── server.js            # Express REST endpoints & Socket.io event handlers
│   └── .env                 # Backend environment configuration
│
├── frontend/
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx   # Main chat screen, message feed & emoji picker
│   │   │   ├── Login.jsx        # Username & avatar selection screen
│   │   │   └── Sidebar.jsx      # User list, search, room selector & theme switch
│   │   ├── hooks/
│   │   │   └── useSocket.js     # Custom React hook encapsulating Socket.io logic
│   │   ├── App.jsx              # Main application root & state orchestration
│   │   ├── index.css            # Global CSS variables, typography & theme rules
│   │   └── main.jsx             # React DOM entry point
│   ├── index.html           # HTML template
│   ├── package.json         # Frontend dependencies and Vite scripts
│   ├── vite.config.js       # Vite configuration
│   └── .env                 # Frontend environment configuration
│
└── README.md                # Project documentation
```

---

## 🔌 Socket.io Events Architecture

| Event Name        | Direction       | Payload                           | Description                                     |
| :---------------- | :-------------- | :-------------------------------- | :---------------------------------------------- |
| `join`            | Client ➔ Server | `{ username, avatar }`            | Registers user socket and updates online status |
| `send_message`    | Client ➔ Server | `{ sender, recipient, content }`  | Dispatches new chat message                     |
| `receive_message` | Server ➔ Client | `Message` object                  | Receives public or targeted private message     |
| `typing`          | Client ➔ Server | `{ sender, recipient, isTyping }` | Emits typing state changes                      |
| `user_typing`     | Server ➔ Client | `{ sender, recipient, isTyping }` | Delivers typing indicator to recipient/room     |
| `mark_read`       | Client ➔ Server | `{ sender, recipient }`           | Marks unread messages as read                   |
| `messages_read`   | Server ➔ Client | `{ reader, sender }`              | Confirms read receipt back to the sender        |
| `update_users`    | Server ➔ Client | `Array<User>`                     | Broadcasts updated list of users and statuses   |
| `disconnect`      | Client ➔ Server | —                                 | Handles disconnection and offline state         |

---

## 🌐 REST API Endpoints

| Method | Endpoint        | Query / Body Parameters                            | Description                                     |
| :----- | :-------------- | :------------------------------------------------- | :---------------------------------------------- |
| `GET`  | `/api/messages` | `?sender=<username>&recipient=<username\|general>` | Fetch chat history (Direct or General)          |
| `POST` | `/api/messages` | `{ sender, recipient, content }`                   | Fallback HTTP message creation and broadcast    |
| `GET`  | `/api/users`    | —                                                  | Fetch all registered users with presence status |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your system:

- **Node.js** (v18.x or higher recommended) — [Download Node.js](https://nodejs.org/)
- **MongoDB** (Local instance running at `mongodb://127.0.0.1:27017` or MongoDB Atlas URI) — [Download MongoDB](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** / **pnpm**

---

### ⚙️ Installation & Setup

#### 1. Clone the repository

```bash
git clone <repository-url>
cd ChatApp
```

#### 2. Configure Backend

Navigate to the `backend` directory and install dependencies:

```bash
cd backend
npm install
```

Create or verify the `backend/.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/chatapp
```

Start the backend server:

```bash
# Development mode with nodemon
npm run dev

# Or standard start
npm start
```

_The server will start on `http://localhost:5000` and connect to MongoDB._

---

#### 3. Configure Frontend

Open a new terminal window, navigate to the `frontend` directory, and install dependencies:

```bash
cd frontend
npm install
```

Create or verify the `frontend/.env` file:

```env
VITE_BACKEND_URL=http://localhost:5000
```

Start the Vite development server:

```bash
npm run dev
```

_The React application will be available at `http://localhost:5173`._

---

## 🧪 Testing Multi-User Chat Locally

To test real-time communication between multiple users:

1. Open `http://localhost:5173` in **Browser Tab 1** (e.g., Chrome).
2. Choose a username (e.g., `Alice`), pick an avatar, and join.
3. Open `http://localhost:5173` in **Incognito Window** or **Browser Tab 2** (e.g., Firefox).
4. Choose another username (e.g., `Bob`), select an avatar, and join.
5. You can now chat in the **General Room** or select the user under **Direct Messages** to chat privately, see typing indicators, and inspect read receipts in real time!

---

## 🔐 Environment Variables Summary

### Backend (`backend/.env`)

| Variable      | Description                                        | Default                             |
| :------------ | :------------------------------------------------- | :---------------------------------- |
| `PORT`        | Port on which the Express & Socket server runs     | `5000`                              |
| `MONGODB_URI` | MongoDB connection string (Local or MongoDB Atlas) | `mongodb://127.0.0.1:27017/chatapp` |

### Frontend (`frontend/.env`)

| Variable           | Description                                       | Default                 |
| :----------------- | :------------------------------------------------ | :---------------------- |
| `VITE_BACKEND_URL` | Base URL of the backend Socket.io and REST server | `http://localhost:5000` |

---

## 🔮 Future Enhancements

- 📎 File & Media Attachments (Images, Audio, Documents)
- 🔔 Audio Notifications and Web Push Notifications
- 🔐 End-to-End Encryption (E2EE)
- 👥 Custom Group Chats / Channels creation
- 📞 WebRTC Audio & Video Calling

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
