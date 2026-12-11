import { io, Socket } from "socket.io-client";

class ChatSocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    if (this.socket && this.socket.connected) {
      return this.socket;
    }

    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

    this.socket = io(`${socketUrl}/chat`, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    this.socket.on("connect", () => {
      console.log("Connected to Chat Gateway Socket:", this.socket?.id);
    });

    this.socket.on("connect_error", (error) => {
      console.error("Chat Socket Connection Error:", error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket() {
    return this.socket;
  }

  joinConversation(conversationId: string) {
    this.socket?.emit("conversation:join", { conversationId });
  }

  leaveConversation(conversationId: string) {
    this.socket?.emit("conversation:leave", { conversationId });
  }

  sendMessage(conversationId: string, content: string, orderId?: string) {
    this.socket?.emit("message:send", { conversationId, content, orderId });
  }

  sendTypingStart(conversationId: string) {
    this.socket?.emit("typing:start", { conversationId });
  }

  sendTypingStop(conversationId: string) {
    this.socket?.emit("typing:stop", { conversationId });
  }

  createForward(conversationId: string, toStaffId: string, note?: string, messageId?: string) {
    this.socket?.emit("forward:create", { conversationId, toStaffId, note, messageId });
  }

  createOrderFromChat(conversationId: string, orderPayload: any) {
    this.socket?.emit("order:createFromChat", { conversationId, ...orderPayload });
  }
}

export const chatSocketService = new ChatSocketService();
