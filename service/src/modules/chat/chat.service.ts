import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class ChatService {
  constructor(private readonly prisma: PrismaService) {}

  // List conversations for staff
  async getConversations(
    user: { id: string; permissions: string[] },
    status?: string,
    page = 1,
    limit = 20,
  ) {
    const skip = (page - 1) * limit;
    let canViewAll = true;
    if (user) {
      if (Array.isArray(user.permissions)) {
        canViewAll = user.permissions.includes("chat.view_all");
      } else if (Array.isArray((user as any).roles)) {
        const roles = (user as any).roles;
        canViewAll = roles.some((r: any) => {
          if (r.code === "admin" || r.code === "super_admin") return true;
          if (Array.isArray(r.permissions)) {
            return r.permissions.some((p: any) => p.code === "chat.view_all" || p.code === "chat.view");
          }
          return false;
        });
      }
    }

    const where: any = {};
    if (status && status !== "ALL") {
      where.status = status.toUpperCase();
    }

    if (!canViewAll && user?.id) {
      where.OR = [
        { assignedStaffId: user.id },
        { status: "QUEUED" },
        { forwards: { some: { forwardedToId: user.id } } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.conversation.findMany({
        where,
        skip,
        take: limit,
        orderBy: { lastMessageAt: "desc" },
        include: {
          customer: {
            select: { id: true, name: true, phone: true, email: true, photoUrl: true },
          },
          assignedStaff: {
            select: { id: true, name: true, avatarUrl: true, chatStatus: true },
          },
          messages: {
            take: 1,
            orderBy: { createdAt: "desc" },
          },
          forwards: {
            where: { status: "PENDING" },
            include: {
              forwardedBy: { select: { id: true, name: true } },
              forwardedTo: { select: { id: true, name: true } },
            },
          },
        },
      }),
      this.prisma.conversation.count({ where }),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get messages for a conversation
  async getConversationMessages(
    conversationId: string,
    page = 1,
    limit = 50,
  ) {
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.message.findMany({
        where: { conversationId },
        skip,
        take: limit,
        orderBy: { createdAt: "asc" },
        include: {
          referencedOrder: {
            select: { id: true, orderNumber: true, totalAmount: true, status: true },
          },
          forwards: {
            include: {
              forwardedBy: { select: { id: true, name: true } },
              forwardedTo: { select: { id: true, name: true } },
            },
          },
        },
      }),
      this.prisma.message.count({
        where: { conversationId },
      }),
    ]);

    return {
      data: items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Create message
  async createMessage(data: {
    conversationId: string;
    senderType: "STAFF" | "CUSTOMER" | "SYSTEM";
    senderId?: string;
    content: string;
    orderId?: string;
    attachmentUrl?: string;
  }) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: data.conversationId },
    });

    if (!conversation) {
      throw new NotFoundException("Conversation not found");
    }

    const message = await this.prisma.message.create({
      data: {
        conversationId: data.conversationId,
        senderType: data.senderType,
        senderId: data.senderId,
        content: data.content,
        orderId: data.orderId,
        attachmentUrl: data.attachmentUrl,
      },
      include: {
        referencedOrder: {
          select: { id: true, orderNumber: true, totalAmount: true, status: true },
        },
      },
    });

    await this.prisma.conversation.update({
      where: { id: data.conversationId },
      data: { lastMessageAt: new Date() },
    });

    return message;
  }

  // Close conversation
  async closeConversation(conversationId: string) {
    return this.prisma.conversation.update({
      where: { id: conversationId },
      data: { status: "CLOSED" },
    });
  }

  // Reassign conversation
  async reassignConversation(conversationId: string, newStaffId: string) {
    const staff = await this.prisma.user.findUnique({
      where: { id: newStaffId },
    });

    if (!staff || !staff.isActive) {
      throw new NotFoundException("Target staff not found or inactive");
    }

    return this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        assignedStaffId: newStaffId,
        status: "ASSIGNED",
      },
      include: {
        assignedStaff: {
          select: { id: true, name: true, avatarUrl: true, chatStatus: true },
        },
      },
    });
  }

  // Create forward
  async createForward(data: {
    conversationId: string;
    messageId?: string;
    forwardedById: string;
    forwardedToId: string;
    note?: string;
  }) {
    const forward = await this.prisma.conversationForward.create({
      data: {
        conversationId: data.conversationId,
        messageId: data.messageId,
        forwardedById: data.forwardedById,
        forwardedToId: data.forwardedToId,
        note: data.note,
        status: "PENDING",
      },
      include: {
        forwardedBy: { select: { id: true, name: true } },
        forwardedTo: { select: { id: true, name: true } },
        message: true,
      },
    });

    return forward;
  }

  // Acknowledge forward
  async acknowledgeForward(forwardId: string, staffId: string) {
    const forward = await this.prisma.conversationForward.findUnique({
      where: { id: forwardId },
    });

    if (!forward) {
      throw new NotFoundException("Forward not found");
    }

    if (forward.forwardedToId !== staffId) {
      throw new ForbiddenException("Only target staff can acknowledge this forward");
    }

    return this.prisma.conversationForward.update({
      where: { id: forwardId },
      data: { status: "ACKNOWLEDGED" },
    });
  }

  // Resolve forward
  async resolveForward(forwardId: string, staffId: string) {
    const forward = await this.prisma.conversationForward.findUnique({
      where: { id: forwardId },
    });

    if (!forward) {
      throw new NotFoundException("Forward not found");
    }

    if (forward.forwardedToId !== staffId && forward.forwardedById !== staffId) {
      throw new ForbiddenException("Only involved staff can resolve this forward");
    }

    return this.prisma.conversationForward.update({
      where: { id: forwardId },
      data: { status: "RESOLVED" },
    });
  }

  // Convert conversation to Order ("Jadikan Order")
  async convertChatToOrder(data: {
    conversationId: string;
    messageId?: string;
    staffId: string;
    productId: string;
    quantity: number;
    notes?: string;
    sablonTechnique?: string;
    colorCount?: number;
    materialStandard?: string;
  }) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: data.conversationId },
      include: { customer: true },
    });

    if (!conversation) {
      throw new NotFoundException("Conversation not found");
    }

    const product = await this.prisma.product.findUnique({
      where: { id: data.productId },
    });

    if (!product) {
      throw new NotFoundException("Product not found");
    }

    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const unitPrice = Number(product.price);
    const totalAmount = unitPrice * data.quantity;

    const order = await this.prisma.order.create({
      data: {
        orderNumber,
        customerId: conversation.customerId,
        status: "PENDING",
        totalAmount,
        notes: data.notes,
        sablonTechnique: data.sablonTechnique,
        colorCount: data.colorCount,
        materialStandard: data.materialStandard,
        createdFromConversationId: data.conversationId,
        createdFromMessageId: data.messageId,
        items: {
          create: {
            productId: data.productId,
            quantity: data.quantity,
            unitPrice,
            subtotal: totalAmount,
          },
        },
      },
      include: {
        customer: true,
        items: { include: { product: true } },
      },
    });

    // Create system message in conversation
    const systemMessage = await this.createMessage({
      conversationId: data.conversationId,
      senderType: "SYSTEM",
      content: `Order #${order.orderNumber} telah dibuat dari percakapan ini. Total: Rp ${totalAmount.toLocaleString("id-ID")}`,
      orderId: order.id,
    });

    return { order, systemMessage };
  }

  async getAvailableStaff() {
    return this.prisma.user.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatarUrl: true,
        chatStatus: true,
      },
      orderBy: { name: "asc" },
    });
  }
}
