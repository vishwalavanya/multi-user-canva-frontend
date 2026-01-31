🎨 Real-Time Collaborative Drawing Board

A real-time multi-user drawing application where multiple users can draw simultaneously on a shared canvas with live synchronization across devices.

This project focuses on real-time collaboration, canvas rendering, and WebSocket-based synchronization, similar to tools like online whiteboards.

🚀 Features

🔐 User Authentication

Login / Signup using Firebase Authentication

Persistent login sessions

🧑‍🤝‍🧑 Multi-User Collaboration

Multiple users can draw at the same time

Live updates across all connected clients

Online users list with real-time status

✏️ Drawing Tools

Freehand brush

Eraser with adjustable size

Shapes: Rectangle, Square, Circle

Color picker

Stroke width control

🔄 Undo / Redo

Global undo and redo that syncs across users

💾 Persistence

Drawings persist after refresh or re-login

New users receive existing canvas state on join

🖱️ Ghost Cursors

See other users’ cursor positions in real time

📱 Responsive Design

Works on desktop and mobile devices

Touch and mouse input supported

🛠️ Tech Stack
Frontend

React + TypeScript

HTML Canvas API (no drawing libraries)

Socket.io (client)

Firebase Authentication

Firebase Firestore

CSS (responsive layout)

Backend

Node.js

Express

Socket.io (WebSocket server)

In-memory state management

🧠 How It Works (High-Level)

Users authenticate using Firebase.

On joining, the client connects to the Socket.io server.

The server sends the current canvas state to the new user.

Drawing actions are streamed in real time using WebSocket events.

Each stroke (brush or shape) is stored on the server.

Undo/Redo updates the shared canvas state for all users.

Cursor positions are broadcast to show live user presence.

📂 Project Structure
client/
├── index.html
├── style.css
├── firebase.ts        # Firebase initialization
├── auth.ts            # Authentication & user state
├── canvas.ts          # Canvas drawing logic
├── websocket.ts       # Socket.io client logic
├── main.tsx           # App bootstrap & routing
└── components/        # UI components

server/
├── server.js          # Express + Socket.io backend
└── package.json

🧪 How to Run Locally
Backend
cd server
npm install
npm start

Frontend
cd client
npm install
npm run dev


Open the app in two different browsers or devices to test real-time collaboration.

⚠️ Known Limitations

Backend uses in-memory storage (data resets if server restarts)

No user roles or permissions yet

Canvas data is not stored permanently in a database (by design for this version)

🔮 Future Improvements

Persistent storage using a database

Room-based multiple canvases

Export canvas as image/PDF

Voice or chat integration

Performance optimization for large numbers of users

🧩 Challenges & Learnings

Handling real-time synchronization without conflicts

Managing canvas redraw efficiently

Supporting both mouse and touch inputs

Keeping brush strokes and shapes consistent across devices

Designing undo/redo that works globally across users

This project helped me gain deeper understanding of WebSockets, real-time systems, and collaborative application design.``
