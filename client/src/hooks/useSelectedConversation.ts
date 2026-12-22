import { formatMessageTime } from "../lib/utils";
import { useAuthStore } from "../store/useAuthStore";
import { useChatStore } from "../store/useChatStore";
import type { ConversationViewModel, Message, User } from "../types/chat";
import { useMediaQuery } from "./useMediaQuery";

// John Doe -> JD
export function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((namePart) => namePart[0])
    .join("");
}

interface MapUserToConversationParams {
  user: User;
  messages: Message[];
  authUser: User | null;
  onlineUsers: string[];
}

// Adapter: converts raw backend shapes (User + Message[]) into the UI view-model.
function mapUserToConversation({
  user,
  messages,
  authUser,
  onlineUsers,
}: MapUserToConversationParams): ConversationViewModel {
  const mappedMessages = messages.map((message) => ({
    id: message._id,
    role:
      String(message.senderId) === String(authUser?._id)
        ? ("me" as const)
        : ("them" as const),
    text: message.text || "",
    time: formatMessageTime(message.createdAt),
    imageUrl: message.image,
    videoUrl: message.video,
  }));

  return {
    id: user._id,
    peer: {
      name: user.fullName,
      subtitle: user.email,
      isOnline: onlineUsers.includes(user._id),
      avatarUrl: user.profilePic,
      initials: getInitials(user.fullName),
    },
    messages: mappedMessages,
  };
}

export function useSelectedConversation() {
  const activeConversationId = useChatStore(
    (state) => state.activeConversationId,
  );
  const conversations = useChatStore((state) => state.conversations);
  const users = useChatStore((state) => state.users);
  const messages = useChatStore((state) => state.messages);

  const authUser = useAuthStore((state) => state.authUser);
  const onlineUsers = useAuthStore((state) => state.onlineUsers);

  const isLargeScreen = useMediaQuery("(min-width: 1024px)");

  const selectedUser = activeConversationId
    ? users.find((user) => user._id === activeConversationId) ||
      conversations.find((user) => user._id === activeConversationId)
    : null;

  const activeConversation = selectedUser
    ? mapUserToConversation({
        user: selectedUser,
        messages,
        authUser,
        onlineUsers,
      })
    : null;

  return {
    activeConversation,
    activeConversationId,
    isLargeScreen,
  };
}
