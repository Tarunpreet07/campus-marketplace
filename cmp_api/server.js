import http from "http";
import { Server } from "socket.io";
import app from "./app.js";
import { db } from "./config/db.js";
import { setupSocket } from "./api/socket/socket.js";

const port = process.env.PORT || 5000;

const allowedOrigins = process.env.CLIENT_ORIGINS
  ? process.env.CLIENT_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5173", "http://127.0.0.1:5173"];

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

// Setup socket handlers
setupSocket(io);

// db
db();

// Start server
server.listen(port, () => {
  console.log(`localhost running at port ${port}`);
});