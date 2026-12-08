// ============================================================
// audit.service.ts - Writes audit log entries for important
// actions (admit, discharge, payments, stock changes...).
// ============================================================
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type Actor = { id?: number | null; name: string; role: string };

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  async log(
    actor: Actor,
    action: string,
    entity: string,
    entityId?: number | null,
    details?: string,
  ) {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: actor?.id ?? null,
          userName: actor?.name ?? 'System',
          role: actor?.role ?? 'SYSTEM',
          action,
          entity,
          entityId: entityId ?? null,
          details: details ?? null,
        },
      });
    } catch {
      // Audit failures must never break the main operation.
    }
  }

  // Helper: build an actor from a JWT user (id/email/role) by
  // looking up the display name in the database.
  async actorFromUser(user: { id: number; email?: string; role: string }): Promise<Actor> {
    const dbUser = await this.prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true },
    });
    return { id: user.id, name: dbUser?.name ?? user.email ?? 'Unknown', role: user.role };
  }
}
