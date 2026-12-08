// ============================================================
// jwt-auth.guard.ts - Protects a route: the request must carry
// a valid JWT token, otherwise NestJS returns 401 Unauthorized.
// Usage: @UseGuards(JwtAuthGuard) above a controller or route.
// ============================================================
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
