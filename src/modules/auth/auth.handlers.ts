import { ApiResponse } from "@/lib/api-response";
import type { meRoute } from "@/modules/auth/auth.routes";
import { getMe } from "@/modules/auth/auth.service";
import type { Handler } from "@/types/hono";

export const meHandler: Handler<typeof meRoute> = async (c: any) => {
  const user = c.var.user;
  const result = await getMe(user.id);
  return ApiResponse.success(c, result);
};
