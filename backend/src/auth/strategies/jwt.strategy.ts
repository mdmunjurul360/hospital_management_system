// ============================================================
// jwt.strategy.ts - How the backend verifies a login token.
// When a request arrives with "Authorization: Bearer <token>",
// Passport checks the token signature with our secret key.
// If valid, the token payload (user id, email, role) becomes
// request.user for the rest of the request.
// ============================================================
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'fallback-secret',
    });
  }

  // Whatever this returns is attached to request.user
  async validate(payload: { sub: number; email: string; role: string }) {
    return { id: payload.sub, email: payload.email, role: payload.role };
  }
}
