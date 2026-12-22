import { create } from "zustand";
import { io, type Socket } from "socket.io-client";
import { axiosInstance } from "../lib/axios";
import type { ServerToClientEvents, User } from "../types/chat";

const BASE_URL =
  import.meta.env.MODE === "development" ? "http://localhost:5001" : "/";

export type AppSocket = Socket<ServerToClientEvents, Record<string, never>>;

interface AuthState {
  authUser: User | null;
  isCheckingAuth: boolean;
  onlineUsers: string[];
  socket: AppSocket | null;
  checkAuth: () => Promise<void>;
  clearAuth: () => void;
  connectSocket: (user: User | null) => void;
  disconnectSocket: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  authUser: null,
  isCheckingAuth: true,
  onlineUsers: [],
  socket: null,

  checkAuth: async () => {
    set({ isCheckingAuth: true });
    try {
      const res = await axiosInstance.get<User>("/auth/check");
      set({ authUser: res.data });
      get().connectSocket(res.data);
    } catch (error) {
      console.error("Error in checkAuth:", error);
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  clearAuth: () => {
    set({ authUser: null, isCheckingAuth: false, onlineUsers: [] });
    get().disconnectSocket();
  },

  connectSocket: (user) => {
    if (!user || get().socket?.connected) return;
    const socket: AppSocket = io(BASE_URL, { query: { userId: user._id } });
    set({ socket });
    socket.on("getOnlineUser", (userIds) => {
      set({ onlineUsers: userIds });
    });
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket?.connected) socket.disconnect();
    set({ socket: null });
  },
}));
