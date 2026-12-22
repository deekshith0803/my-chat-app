import express from "express";
import http from "node:http";
import { Server } from "socket.io";
import type { MessageDocument } from "../models/message.model.js";

export interface ServerToClientEvents {
  getOnlineUser: (userIds: string[]) => void;
  newMessage: (message: MessageDocument) => void;
}

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL?.replace(/\/+$/, "");

const io = new Server<Record<string, never>, ServerToClientEvents>(server, {
  cors: { origin: allowedOrigin ? [allowedOrigin] : [], credentials: true },
});

// online users map = { userId: socketId }
const userSocketMap: Record<string, string> = {};

const getReceiverSocketId = (userId: string): string | undefined => {
  return userSocketMap[userId];
};

io.on("connection", (socket) => {
  const rawUserId = socket.handshake.query.userId;
  const userId = typeof rawUserId === "string" ? rawUserId : undefined;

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
