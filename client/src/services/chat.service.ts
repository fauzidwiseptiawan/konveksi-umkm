import { apiClient } from "./api-client";

export interface ConversationCustomer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  photoUrl?: string;
}

export interface ConversationStaff {
  id: string;
  name: string;
}

export interface MessageReferencedOrder {
  id: string;
  orderNumber: string;
  totalAmount: number;
}

export interface ChatMessageItem {
  id: string;
  senderType: "STAFF" | "CUSTOMER" | "SYSTEM";
  senderId?: string;
  content: string;
  createdAt: string;
  referencedOrder?: MessageReferencedOrder;
}

export interface ConversationForward {
  id: string;
  note?: string;
  forwardedBy?: { name: string };
  forwardedTo?: { name: string };
}

export interface ConversationItem {
  id: string;
  status: string;
  customer?: ConversationCustomer;
  assignedStaff?: ConversationStaff;
  messages?: ChatMessageItem[];
  forwards?: ConversationForward[];
}

export const chatService = {
  getConversations: (status?: string, page = 1, limit = 20) => {
    const query = new URLSearchParams();
    if (status && status !== "ALL") query.append("status", status);
    query.append("page", String(page));
    query.append("limit", String(limit));
    const queryString = query.toString();
    return apiClient<ConversationItem[]>(`/conversations?${queryString}`);
  },

  getMessages: (conversationId: string, page = 1, limit = 50) => {
    return apiClient<ChatMessageItem[]>(`/conversations/${conversationId}/messages?page=${page}&limit=${limit}`);
  },

  closeConversation: (conversationId: string) => {
    return apiClient<ConversationItem>(`/conversations/${conversationId}/close`, {
      method: "PATCH",
    });
  },

  reassignConversation: (conversationId: string, staffId: string) => {
    return apiClient<ConversationItem>(`/conversations/${conversationId}/reassign`, {
      method: "PATCH",
      body: JSON.stringify({ staffId }),
    });
  },

  createForward: (conversationId: string, data: { messageId?: string; toStaffId: string; note?: string }) => {
    return apiClient<any>(`/conversations/${conversationId}/forwards`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  createOrderFromChat: (
    conversationId: string,
    data: {
      messageId?: string;
      productId: string;
      quantity: number;
      notes?: string;
      sablonTechnique?: string;
      colorCount?: number;
      materialStandard?: string;
    },
  ) => {
    return apiClient<any>(`/conversations/${conversationId}/orders`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  getAvailableStaff: () => {
    return apiClient<Array<{ id: string; name: string; email: string; avatarUrl?: string; chatStatus?: string }>>(
      "/conversations/staff",
    );
  },
};
