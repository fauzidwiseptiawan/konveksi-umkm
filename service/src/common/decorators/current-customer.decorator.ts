import { createParamDecorator, ExecutionContext, UnauthorizedException } from "@nestjs/common";

export const CurrentCustomer = createParamDecorator(
  (data: string | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const customer = request.user;

    if (!customer) {
      throw new UnauthorizedException("Sesi pelanggan tidak valid atau belum terautentikasi");
    }

    if (data === "customerId" || data === "id") {
      const id = customer.id || customer.customerId;
      if (!id) {
        throw new UnauthorizedException("ID pelanggan tidak ditemukan pada token sesi");
      }
      return String(id);
    }

    return data ? customer?.[data] : customer;
  },
);
