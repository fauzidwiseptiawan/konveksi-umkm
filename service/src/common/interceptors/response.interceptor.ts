import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { ApiResponse } from "../interfaces/response.interface";

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map((res) => {
        // Jika handler mengembalikan objek bersarang yang sudah ada meta/message
        if (
          res &&
          typeof res === "object" &&
          ("data" in res || "meta" in res)
        ) {
          return {
            success: true,
            data: res.data ?? res,
            message: res.message ?? "Success",
            meta: res.meta ?? undefined,
          };
        }

        return {
          success: true,
          data: res,
          message: "Success",
        };
      }),
    );
  }
}
