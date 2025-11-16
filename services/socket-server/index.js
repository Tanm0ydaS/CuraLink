// services/socket-server/index.js
require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const bodyParser = require("body-parser");

const PORT = process.env.PORT || 4000;
const SECRET = process.env.SOCKET_SERVER_SECRET || "dev-secret";

const app = express();
app.use(cors());
app.use(bodyParser.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: true,
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("join", (conversationId) => {
    const room = `conversation:${conversationId}`;
    socket.join(room);
    console.log(`Socket ${socket.id} joined room ${room}`);
  });

  socket.on("leave", (conversationId) => {
    const room = `conversation:${conversationId}`;
    socket.leave(room);
    console.log(`Socket ${socket.id} left room ${room}`);
  });

  socket.on("disconnect", (reason) => {
    console.log("Socket disconnected:", socket.id, reason);
  });
});

// Secure emit endpoint used by your Next.js server (server -> server)
app.post("/emit", (req, res) => {
  const incomingSecret = req.header("x-server-secret");
  if (!incomingSecret || incomingSecret !== SECRET) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  const { room, event = "new-message", payload } = req.body;
  if (!room || !payload) {
    return res.status(400).json({ ok: false, error: "room and payload required" });
  }

  io.to(room).emit(event, payload);
  return res.json({ ok: true });
});

app.get("/health", (req, res) => res.json({ ok: true }));

server.listen(PORT, () => {
  console.log(`Socket server listening on port ${PORT}`);
});
