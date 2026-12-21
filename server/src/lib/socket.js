import experss from "express";
import http from "http";
import { Server } from "socket.io";

const app = experss();
const server = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL?.replace(/\/+$/, "");

const io = new Server(server, {
  cors: { origin: allowedOrigin ? [allowedOrigin] : [], credentials: true },
});

const getReceiverSocketId = (userId) => {
  return userSocketMap[userId];
};

// online users map = { userId: socketId }
const userSocketMap = {};

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;

  if (userId) userSocketMap[userId] = socket.id;

  // io.emit() sends event to everyone - broadcast
  io.emit("getOnlineUser", Object.keys(userSocketMap));

  // socket.on is used to listen for events
  socket.on("disconnect", () => {
    if (userId) delete userSocketMap[userId];
    io.emit("getOnlineUser", Object.keys(userSocketMap));
  });
});

export { app, server, io, getReceiverSocketId };
