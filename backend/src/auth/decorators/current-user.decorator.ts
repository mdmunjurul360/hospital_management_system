// ============================================================
// current-user.decorator.ts - Lets a controller easily get the
// logged-in user, e.g.:  getProfile(@CurrentUser() user)
// The user object is attached to the request by JwtAuthGuard.
// ============================================================
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
