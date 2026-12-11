import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../database/prisma.service";

@Injectable()
export class MeService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyProfile(customerId: string) {
    if (!customerId || typeof customerId !== "string") {
      throw new BadRequestException("Customer ID is required");
    }

    const customer = await this.prisma.customer.findUnique({
      where: { id: customerId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        photoUrl: true,
        npwp: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!customer) {
      throw new NotFoundException("Customer profile not found");
    }

    return customer;
  }

  async updateMyProfile(
    customerId: string,
    data: { name?: string; phone?: string; address?: string; photoUrl?: string },
  ) {
    if (!customerId || typeof customerId !== "string") {
      throw new BadRequestException("Customer ID is required");
    }

    return this.prisma.customer.update({
      where: { id: customerId },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        photoUrl: true,
        updatedAt: true,
      },
    });
  }

  async getMyOrders(customerId: string, page = 1, limit = 10) {
    if (!customerId || typeof customerId !== "string") {
      return {
        data: [],
        meta: {
          total: 0,
          page,
          limit,
          totalPages: 0,
        },
      };
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { customerId, deletedAt: null },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, sku: true },
              },
            },
          },
          invoice: {
            select: { id: true, invoiceNumber: true, status: true },
          },
          design: {
            select: { id: true, status: true, publicToken: true },
          },
        },
      }),
      this.prisma.order.count({
        where: { customerId, deletedAt: null },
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

  async getMyOrderDetail(customerId: string, orderId: string) {
    if (!customerId || typeof customerId !== "string") {
      throw new ForbiddenException("You do not have permission to view this order");
    }

    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        customer: true,
        items: {
          include: {
            product: true,
          },
        },
        invoice: {
          include: {
            payments: true,
          },
        },
        design: {
          include: {
            revisions: true,
          },
        },
        productionLogs: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!order || order.deletedAt) {
      throw new NotFoundException("Order not found");
    }

    if (order.customerId !== customerId) {
      throw new ForbiddenException("You do not have permission to view this order");
    }

    return order;
  }

  async getOrCreateMyConversation(customerId: string) {
    if (!customerId || typeof customerId !== "string") {
      throw new BadRequestException("Customer ID is required");
    }

    // Check if there is an active (non-closed) conversation
    let conversation = await this.prisma.conversation.findFirst({
      where: {
        customerId,
        status: { in: ["QUEUED", "ASSIGNED"] },
      },
      include: {
        assignedStaff: {
          select: { id: true, name: true, avatarUrl: true, chatStatus: true },
        },
      },
    });

    if (!conversation) {
      // Find an available online staff with least busy assigned conversations
      const availableStaff = await this.prisma.user.findFirst({
        where: {
          isActive: true,
          chatStatus: "ONLINE",
          roles: {
            some: {
              permissions: {
                some: { code: "chat.handle" },
              },
            },
          },
        },
        orderBy: {
          assignedConversations: { _count: "asc" },
        },
      });

      conversation = await this.prisma.conversation.create({
        data: {
          customerId,
          assignedStaffId: availableStaff ? availableStaff.id : null,
          status: availableStaff ? "ASSIGNED" : "QUEUED",
        },
        include: {
          assignedStaff: {
            select: { id: true, name: true, avatarUrl: true, chatStatus: true },
          },
        },
      });
    }

    return conversation;
  }

  async getMyConversationMessages(customerId: string, page = 1, limit = 50) {
    if (!customerId || typeof customerId !== "string") {
      return {
        conversation: null,
        messages: {
          data: [],
          meta: { total: 0, page, limit, totalPages: 0 },
        },
      };
    }

    const conversation = await this.getOrCreateMyConversation(customerId);
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where: { conversationId: conversation.id },
        skip,
        take: limit,
        orderBy: { createdAt: "asc" },
        include: {
          referencedOrder: {
            select: { id: true, orderNumber: true, totalAmount: true, status: true },
          },
        },
      }),
      this.prisma.message.count({
        where: { conversationId: conversation.id },
      }),
    ]);

    return {
      conversation,
      messages: {
        data: messages,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    };
  }
}
