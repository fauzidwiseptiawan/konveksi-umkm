import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { PermissionsGuard } from "../../common/guards/permissions.guard";
import { Permissions } from "../../common/decorators/permissions.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { PERMISSIONS } from "../../common/constants/permission.constants";
import { ChatService } from "./chat.service";

@ApiTags("Realtime Chat & CS")
@ApiBearerAuth()
@Controller("conversations")
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get("staff")
  @HttpCode(HttpStatus.OK)
  @Permissions(PERMISSIONS.CHAT.VIEW, PERMISSIONS.CHAT.HANDLE, PERMISSIONS.CHAT.FORWARD)
  @ApiOperation({ summary: "Ambil daftar staf internal yang tersedia untuk forward chat" })
  @ApiResponse({ status: 200, description: "Daftar staf berhasil diambil" })
  async getAvailableStaff() {
    return this.chatService.getAvailableStaff();
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @Permissions(PERMISSIONS.CHAT.VIEW, PERMISSIONS.CHAT.HANDLE)
  @ApiOperation({ summary: "Ambil daftar percakapan chat realtime (Staff CS)" })
  @ApiResponse({ status: 200, description: "Daftar percakapan berhasil diambil" })
  async getConversations(
    @CurrentUser() user: { id: string; permissions: string[] },
    @Query("status") status?: string,
    @Query("page") page = 1,
    @Query("limit") limit = 20,
  ) {
    return this.chatService.getConversations(
      user,
      status,
      Number(page),
      Number(limit),
    );
  }

  @Get(":id/messages")
  @HttpCode(HttpStatus.OK)
  @Permissions(PERMISSIONS.CHAT.VIEW, PERMISSIONS.CHAT.HANDLE)
  @ApiOperation({ summary: "Ambil pesan-pesan dalam percakapan spesifik" })
  @ApiResponse({ status: 200, description: "Daftar pesan berhasil diambil" })
  async getMessages(
    @Param("id") conversationId: string,
    @Query("page") page = 1,
    @Query("limit") limit = 50,
  ) {
    return this.chatService.getConversationMessages(
      conversationId,
      Number(page),
      Number(limit),
    );
  }

  @Patch(":id/close")
  @HttpCode(HttpStatus.OK)
  @Permissions(PERMISSIONS.CHAT.CLOSE)
  @ApiOperation({ summary: "Tutup percakapan (Selesai diproses)" })
  @ApiResponse({ status: 200, description: "Percakapan berhasil ditutup" })
  async closeConversation(@Param("id") conversationId: string) {
    return this.chatService.closeConversation(conversationId);
  }

  @Patch(":id/reassign")
  @HttpCode(HttpStatus.OK)
  @Permissions(PERMISSIONS.CHAT.REASSIGN)
  @ApiOperation({ summary: "Alihkan penanganan percakapan ke Staff CS lain" })
  @ApiResponse({ status: 200, description: "Percakapan berhasil dialihkan" })
  async reassignConversation(
    @Param("id") conversationId: string,
    @Body("staffId") newStaffId: string,
  ) {
    return this.chatService.reassignConversation(conversationId, newStaffId);
  }

  @Post(":id/forwards")
  @HttpCode(HttpStatus.CREATED)
  @Permissions(PERMISSIONS.CHAT.FORWARD)
  @ApiOperation({ summary: "Teruskan (Forward) pesan chat ke divisi/staff spesifik" })
  @ApiResponse({ status: 201, description: "Pesan forward berhasil dibuat" })
  async createForward(
    @Param("id") conversationId: string,
    @CurrentUser("userId") staffId: string,
    @Body()
    body: {
      messageId?: string;
      toStaffId: string;
      note?: string;
    },
  ) {
    return this.chatService.createForward({
      conversationId,
      messageId: body.messageId,
      forwardedById: staffId,
      forwardedToId: body.toStaffId,
      note: body.note,
    });
  }

  @Patch("forwards/:id/acknowledge")
  @HttpCode(HttpStatus.OK)
  @Permissions(PERMISSIONS.CHAT.HANDLE)
  @ApiOperation({ summary: "Konfirmasi penerimaan pesan forward (Acknowledge)" })
  @ApiResponse({ status: 200, description: "Pesan forward berhasil dikonfirmasi" })
  async acknowledgeForward(
    @Param("id") forwardId: string,
    @CurrentUser("userId") staffId: string,
  ) {
    return this.chatService.acknowledgeForward(forwardId, staffId);
  }

  @Patch("forwards/:id/resolve")
  @HttpCode(HttpStatus.OK)
  @Permissions(PERMISSIONS.CHAT.HANDLE)
  @ApiOperation({ summary: "Selesaikan penanganan pesan forward (Resolve)" })
  @ApiResponse({ status: 200, description: "Pesan forward berhasil diselesaikan" })
  async resolveForward(
    @Param("id") forwardId: string,
    @CurrentUser("userId") staffId: string,
  ) {
    return this.chatService.resolveForward(forwardId, staffId);
  }

  @Post(":id/orders")
  @HttpCode(HttpStatus.CREATED)
  @Permissions(PERMISSIONS.ORDER.CREATE)
  @ApiOperation({ summary: "Konversi diskusi chat langsung menjadi pesanan/order baru" })
  @ApiResponse({ status: 201, description: "Pesanan dari chat berhasil dibuat" })
  async createOrderFromChat(
    @Param("id") conversationId: string,
    @CurrentUser("userId") staffId: string,
    @Body()
    body: {
      messageId?: string;
      productId: string;
      quantity: number;
      notes?: string;
      sablonTechnique?: string;
      colorCount?: number;
      materialStandard?: string;
    },
  ) {
    return this.chatService.convertChatToOrder({
      ...body,
      conversationId,
      staffId,
    });
  }
}
