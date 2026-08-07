import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from "@nestjs/websockets";
import { Server, Socket } from "socket.io";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { ChatService } from "./chat.service";
import { Logger } from "@nestjs/common";

@WebSocketGateway({
  namespace: "/chat",
  cors: {
    origin: "*",
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly chatService: ChatService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.split(" ")[1] ||
        (client.handshake.query?.token as string);

      if (!token) {
        client.disconnect();
        return;
      }

      const payload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>("JWT_ACCESS_SECRET"),
      });

      client.data.user = payload;
      const roleType = payload.aud === "customer" ? "customer" : "staff";
      this.logger.log(`Client connected: ${client.id} (${roleType}: ${payload.sub})`);

      // If staff, join personal room for forwards
      if (roleType === "staff") {
        client.join(`forward:${payload.sub}`);
      }
    } catch (err) {
      this.logger.error(`WS Connection Error: ${err}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage("conversation:join")
  handleJoinConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    client.join(`conversation:${data.conversationId}`);
    return { status: "joined", conversationId: data.conversationId };
  }

  @SubscribeMessage("conversation:leave")
  handleLeaveConversation(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    client.leave(`conversation:${data.conversationId}`);
    return { status: "left", conversationId: data.conversationId };
  }

  @SubscribeMessage("message:send")
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      conversationId: string;
      content: string;
      orderId?: string;
    },
  ) {
    const user = client.data.user;
    const senderType = user.aud === "customer" ? "CUSTOMER" : "STAFF";

    const message = await this.chatService.createMessage({
      conversationId: data.conversationId,
      senderType,
      senderId: user.sub,
      content: data.content,
      orderId: data.orderId,
    });

    this.server.to(`conversation:${data.conversationId}`).emit("message:new", {
      message,
    });

    return message;
  }

  @SubscribeMessage("typing:start")
  handleTypingStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const user = client.data.user;
    client.to(`conversation:${data.conversationId}`).emit("typing:start", {
      conversationId: data.conversationId,
      userId: user.sub,
      role: user.aud === "customer" ? "customer" : "staff",
    });
  }

  @SubscribeMessage("typing:stop")
  handleTypingStop(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { conversationId: string },
  ) {
    const user = client.data.user;
    client.to(`conversation:${data.conversationId}`).emit("typing:stop", {
      conversationId: data.conversationId,
      userId: user.sub,
    });
  }

  @SubscribeMessage("forward:create")
  async handleForwardCreate(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      conversationId: string;
      messageId?: string;
      toStaffId: string;
      note?: string;
    },
  ) {
    const user = client.data.user;
    if (user.aud === "customer") {
      throw new Error("Customers cannot create forwards");
    }

    const forward = await this.chatService.createForward({
      conversationId: data.conversationId,
      messageId: data.messageId,
      forwardedById: user.sub,
      forwardedToId: data.toStaffId,
      note: data.note,
    });

    // Notify target staff via personal forward room
    this.server.to(`forward:${data.toStaffId}`).emit("forward:received", {
      forward,
    });

    return forward;
  }

  @SubscribeMessage("order:createFromChat")
  async handleOrderCreateFromChat(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      conversationId: string;
      messageId?: string;
      productId: string;
      quantity: number;
      notes?: string;
      sablonTechnique?: string;
      colorCount?: number;
      materialStandard?: string;
    },
  ) {
    const user = client.data.user;
    if (user.aud === "customer") {
      throw new Error("Customers cannot create order directly from WS handler");
    }

    const result = await this.chatService.convertChatToOrder({
      ...data,
      staffId: user.sub,
    });

    // Broadcast system message & created order card to room
    this.server.to(`conversation:${data.conversationId}`).emit("message:new", {
      message: result.systemMessage,
    });

    this.server.to(`conversation:${data.conversationId}`).emit("order:created", {
      order: result.order,
      conversationId: data.conversationId,
    });

    return result;
  }
}
