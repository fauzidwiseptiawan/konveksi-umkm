import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiConsumes } from "@nestjs/swagger";

export function ApiGetSystemSettings() {
  return applyDecorators(
    ApiOperation({ summary: "Get system and company settings" }),
    ApiResponse({ status: 200, description: "System settings fetched successfully" }),
  );
}

export function ApiUpdateSystemSettings() {
  return applyDecorators(
    ApiOperation({ summary: "Update system and company settings" }),
    ApiConsumes("multipart/form-data", "application/json"),
    ApiResponse({ status: 200, description: "System settings updated successfully" }),
  );
}
