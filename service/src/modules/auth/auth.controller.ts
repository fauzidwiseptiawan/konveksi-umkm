import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Req,
  Res,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
  Query,
  BadRequestException,
  UseGuards,
} from "@nestjs/common";
import { Request, Response, CookieOptions } from "express";
import { ApiTags } from "@nestjs/swagger";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { ConfigService } from "@nestjs/config";
import { AuthService } from "./auth.service";
import { Public } from "../../common/decorators/public.decorator";
import { CurrentUser } from "../../common/decorators/current-user.decorator";
import { CustomerAuthGuard } from "../../common/guards/customer-auth.guard";
import { CurrentCustomer } from "../../common/decorators/current-customer.decorator";

import { RegisterDto } from "./dto/register.schema";
import { LoginDto } from "./dto/login.schema";
import { VerifyEmailDto } from "./dto/verify-email.schema";
import { ResendVerificationDto } from "./dto/resend-verification.schema";
import { ForgotPasswordDto } from "./dto/forgot-password.schema";
import { ResetPasswordDto } from "./dto/reset-password.schema";
import { ChangePasswordDto } from "./dto/change-password.schema";
import { UpdateProfileDto } from "./dto/update-profile.schema";

import {
  ApiRegister,
  ApiVerifyEmail,
  ApiResendVerification,
  ApiLogin,
  ApiRefresh,
  ApiLogout,
  ApiForgotPassword,
  ApiResetPassword,
  ApiChangePassword,
  ApiGetProfile,
  ApiUpdateProfile,
  ApiStaffInvite,
  ApiStaffSetPassword,
  ApiStaffLogin,
  ApiStaffForgotPassword,
  ApiStaffResetPassword,
  ApiStaffChangePassword,
  ApiStaffGetProfile,
  ApiCustomerRegister,
  ApiCustomerVerifyEmail,
  ApiCustomerLogin,
  ApiCustomerRefresh,
  ApiCustomerLogout,
  ApiCustomerForgotPassword,
  ApiCustomerResetPassword,
  ApiCustomerChangePassword,
  ApiCustomerGetProfile,
} from "./auth.swagger";

const getCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
  maxAge: 7 * 24 * 60 * 60 * 1000,
});

@ApiTags("Authentication - Staff")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Public()
  @Post("register")
  @HttpCode(HttpStatus.CREATED)
  @ApiRegister()
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post("verify-email")
  @HttpCode(HttpStatus.OK)
  @ApiVerifyEmail()
  async verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto);
  }

  @Public()
  @Get("verify-email")
  async verifyEmailGet(
    @Query("token") token: string,
    @Res() res: Response,
  ) {
    const frontendUrl =
      this.configService.get<string>("FRONTEND_URL") || "http://localhost:3000";
    try {
      if (!token) {
        throw new BadRequestException("Token is required");
      }
      await this.authService.verifyEmail({ token });
      return res.redirect(`${frontendUrl}/auth/login?verified=true`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Verification failed";
      return res.redirect(
        `${frontendUrl}/auth/login?verified=false&error=${encodeURIComponent(
          message,
        )}`,
      );
    }
  }

  @Public()
  @Post("resend-verification")
  @HttpCode(HttpStatus.OK)
  @ApiResendVerification()
  async resendVerification(@Body() dto: ResendVerificationDto) {
    return this.authService.resendVerification(dto);
  }

  @Public()
  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiLogin()
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(dto);

    res.cookie("refreshToken", result.refreshTokenPlain, getCookieOptions());

    return {
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @Public()
  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  @ApiRefresh()
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.refreshToken;
    const result = await this.authService.refresh(refreshToken);

    res.cookie("refreshToken", result.newRefreshTokenPlain, getCookieOptions());

    return {
      accessToken: result.accessToken,
    };
  }

  @Public()
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  @ApiLogout()
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.refreshToken;
    const result = await this.authService.logout(refreshToken);

    res.clearCookie("refreshToken", {
      path: "/",
    });

    return result;
  }

  @Public()
  @Post("forgot-password")
  @HttpCode(HttpStatus.OK)
  @ApiForgotPassword()
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Public()
  @Post("reset-password")
  @HttpCode(HttpStatus.OK)
  @ApiResetPassword()
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @Post("change-password")
  @HttpCode(HttpStatus.OK)
  @ApiChangePassword()
  async changePassword(
    @CurrentUser("userId") userId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(userId, dto);
  }

  @Get("me")
  @HttpCode(HttpStatus.OK)
  @ApiGetProfile()
  async getProfile(@CurrentUser("userId") userId: string) {
    return this.authService.getProfile(userId);
  }

  @Patch("profile")
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(
    FileInterceptor("avatar", {
      storage: memoryStorage(),
    }),
  )
  @ApiUpdateProfile()
  async updateProfile(
    @CurrentUser("userId") userId: string,
    @Body() dto: UpdateProfileDto,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }), // 2MB
          new FileTypeValidator({
            fileType: "image/.*",
          }),
        ],
        fileIsRequired: false,
      }),
    )
    file?: Express.Multer.File,
  ) {
    return this.authService.updateProfile(userId, dto, file);
  }

  // --- Staff Auth Endpoints ---

  @ApiTags("Authentication - Staff")
  @Post("staff/invite")
  @HttpCode(HttpStatus.CREATED)
  @ApiStaffInvite()
  async inviteStaff(
    @CurrentUser("userId") adminId: string,
    @Body() body: { name: string; email: string; roleId?: string },
  ) {
    return this.authService.inviteStaff(body, adminId);
  }

  @ApiTags("Authentication - Staff")
  @Public()
  @Post("staff/set-password")
  @HttpCode(HttpStatus.OK)
  @ApiStaffSetPassword()
  async setPasswordStaff(@Body() body: { token: string; newPassword: string }) {
    return this.authService.setPasswordStaff(body);
  }

  @ApiTags("Authentication - Staff")
  @Public()
  @Post("staff/login")
  @HttpCode(HttpStatus.OK)
  @ApiStaffLogin()
  async staffLogin(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.login(dto, res);
  }

  @ApiTags("Authentication - Staff")
  @Public()
  @Post("staff/forgot-password")
  @HttpCode(HttpStatus.OK)
  @ApiStaffForgotPassword()
  async staffForgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @ApiTags("Authentication - Staff")
  @Public()
  @Post("staff/reset-password")
  @HttpCode(HttpStatus.OK)
  @ApiStaffResetPassword()
  async staffResetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @ApiTags("Authentication - Staff")
  @Post("staff/change-password")
  @HttpCode(HttpStatus.OK)
  @ApiStaffChangePassword()
  async staffChangePassword(
    @CurrentUser("userId") userId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(userId, dto);
  }

  @ApiTags("Authentication - Staff")
  @Get("staff/me")
  @HttpCode(HttpStatus.OK)
  @ApiStaffGetProfile()
  async staffMe(@CurrentUser("userId") userId: string) {
    return this.authService.getProfile(userId);
  }

  // --- Customer Auth Endpoints ---

  @ApiTags("Authentication - Customer")
  @Public()
  @Post("customer/register")
  @HttpCode(HttpStatus.CREATED)
  @ApiCustomerRegister()
  async customerRegister(@Body() body: { name: string; email: string; password: string; phone?: string }) {
    return this.authService.customerRegister(body);
  }

  @ApiTags("Authentication - Customer")
  @Public()
  @Post("customer/verify-email")
  @HttpCode(HttpStatus.OK)
  @ApiCustomerVerifyEmail()
  async customerVerifyEmail(@Body() body: { token: string }) {
    return this.authService.customerVerifyEmail(body);
  }

  @ApiTags("Authentication - Customer")
  @Public()
  @Post("customer/login")
  @HttpCode(HttpStatus.OK)
  @ApiCustomerLogin()
  async customerLogin(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.customerLogin(dto);

    res.cookie("customer_refreshToken", result.refreshTokenPlain, getCookieOptions());
    res.cookie("customer_access_token", result.accessToken, getCookieOptions());

    return {
      accessToken: result.accessToken,
      customer: result.customer,
    };
  }

  @ApiTags("Authentication - Customer")
  @Public()
  @Post("customer/refresh")
  @HttpCode(HttpStatus.OK)
  @ApiCustomerRefresh()
  async customerRefresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.customer_refreshToken;
    const result = await this.authService.customerRefresh(refreshToken);

    res.cookie("customer_refreshToken", result.newRefreshTokenPlain, getCookieOptions());
    res.cookie("customer_access_token", result.accessToken, getCookieOptions());

    return {
      accessToken: result.accessToken,
    };
  }

  @ApiTags("Authentication - Customer")
  @Public()
  @Post("customer/logout")
  @HttpCode(HttpStatus.OK)
  @ApiCustomerLogout()
  async customerLogout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.customer_refreshToken;
    const result = await this.authService.customerLogout(refreshToken);

    res.clearCookie("customer_refreshToken", { path: "/" });
    res.clearCookie("customer_access_token", { path: "/" });

    return result;
  }

  @ApiTags("Authentication - Customer")
  @Public()
  @Post("customer/forgot-password")
  @HttpCode(HttpStatus.OK)
  @ApiCustomerForgotPassword()
  async customerForgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.customerForgotPassword(dto);
  }

  @ApiTags("Authentication - Customer")
  @Public()
  @Post("customer/reset-password")
  @HttpCode(HttpStatus.OK)
  @ApiCustomerResetPassword()
  async customerResetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.customerResetPassword(dto);
  }

  @ApiTags("Authentication - Customer")
  @UseGuards(CustomerAuthGuard)
  @Post("customer/change-password")
  @HttpCode(HttpStatus.OK)
  @ApiCustomerChangePassword()
  async customerChangePassword(
    @CurrentCustomer("customerId") customerId: string,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.authService.customerChangePassword(customerId, dto);
  }

  @ApiTags("Authentication - Customer")
  @UseGuards(CustomerAuthGuard)
  @Get("customer/me")
  @HttpCode(HttpStatus.OK)
  @ApiCustomerGetProfile()
  async customerMe(@CurrentCustomer("customerId") customerId: string) {
    return this.authService.customerMe(customerId);
  }
}
