export interface User {
  _id: string;
  email: string;
  fullName: string;
  profilePic: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Message {
  _id: string;
  senderId: string;
  receiverId: string;
  text?: string;
  image?: string;
  video?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PeerViewModel {
  name: string;
  subtitle?: string;
  isOnline: boolean;
  avatarUrl: string;
  initials: string;
}

export interface ChatMessageViewModel {
  id: string;
  role: "me" | "them";
  text: string;
  time: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface ConversationViewModel {
  id: string;
  peer: PeerViewModel;
  messages: ChatMessageViewModel[];
}

export interface ConversationListItem {
  conversationId: string;
  id: string;
  name: string;
  avatarUrl: string;
  initials: string;
  isOnline: boolean;
  peer: PeerViewModel;
}

export type SidebarTab = "chats" | "users";

export type ThemeMode = "light" | "dark";

export type ThemePresetId =
  | "default"
  | "sky"
  | "lavender"
  | "mint"
  | "netflix"
  | "uber"
  | "spotify"
  | "coinbase"
  | "airbnb"
  | "discord"
  | "rabbit";

export interface ThemePreset {
  id: ThemePresetId;
  label: string;
  swatch: string;
}

export type WallpaperCategory = "desktop" | "abstract";

export interface WallpaperSection {
  id: WallpaperCategory;
  title: string;
}

export interface Wallpaper {
  id: string;
  category: WallpaperCategory;
  label: string;
  url: string;
}

export interface ServerToClientEvents {
  getOnlineUser: (userIds: string[]) => void;
  newMessage: (message: Message) => void;
}
