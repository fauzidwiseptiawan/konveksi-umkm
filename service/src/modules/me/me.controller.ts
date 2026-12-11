import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { CustomerAuthGuard } from "../../common/guards/customer-auth.guard";
import { CurrentCustomer } from "../../common/decorators/current-customer.decorator";
import { Public } from "../../common/decorators/public.decorator";
import { MeService } from "./me.service";

@ApiTags("Customer Dashboard")
@ApiBearerAuth()
@Controller("me")
@UseGuards(CustomerAuthGuard)
export class MeController {
  constructor(private readonly meService: MeService) {}

  @Get("profile")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Ambil data profil akun Customer yang sedang login" })
  @ApiResponse({ status: 200, description: "Profil Customer berhasil diambil" })
  async getProfile(@CurrentCustomer("customerId") customerId: string) {
    return this.meService.getMyProfile(customerId);
  }

  @Patch("profile")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Perbarui data profil akun Customer (nama, telepon, alamat, foto)" })
  @ApiResponse({ status: 200, description: "Profil Customer berhasil diperbarui" })
  async updateProfile(
    @CurrentCustomer("customerId") customerId: string,
    @Body() body: { name?: string; phone?: string; address?: string; photoUrl?: string },
  ) {
    return this.meService.updateMyProfile(customerId, body);
  }

  @Get("orders")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Ambil daftar pesanan/order milik Customer yang sedang login" })
  @ApiResponse({ status: 200, description: "Daftar pesanan Customer berhasil diambil" })
  async getOrders(
    @CurrentCustomer("customerId") customerId: string,
    @Query("page") page = 1,
    @Query("limit") limit = 10,
  ) {
    return this.meService.getMyOrders(customerId, Number(page), Number(limit));
  }

  @Get("orders/:id")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Ambil detail pesanan/order spesifik milik Customer" })
  @ApiResponse({ status: 200, description: "Detail pesanan Customer berhasil diambil" })
  async getOrderDetail(
    @CurrentCustomer("customerId") customerId: string,
    @Param("id") orderId: string,
  ) {
    return this.meService.getMyOrderDetail(customerId, orderId);
  }

  @Get("conversation")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Ambil atau buat percakapan chat aktif Customer dengan CS Staff" })
  @ApiResponse({ status: 200, description: "Data percakapan Customer berhasil diambil" })
  async getConversation(@CurrentCustomer("customerId") customerId: string) {
    return this.meService.getOrCreateMyConversation(customerId);
  }

  @Get("conversation/messages")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Ambil riwayat pesan chat dalam percakapan Customer" })
  @ApiResponse({ status: 200, description: "Riwayat pesan chat Customer berhasil diambil" })
  async getConversationMessages(
    @CurrentCustomer("customerId") customerId: string,
    @Query("page") page = 1,
    @Query("limit") limit = 50,
  ) {
    return this.meService.getMyConversationMessages(customerId, Number(page), Number(limit));
  }
}
