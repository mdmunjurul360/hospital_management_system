// ============================================================
// roles.decorator.ts - Lets us write @Roles('ADMIN') above a
// route to say "only ADMIN users may use this route".
// The RolesGuard reads this information and enforces it.
// ============================================================
import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
