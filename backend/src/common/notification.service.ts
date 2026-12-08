// ============================================================
// notification.service.ts - Creates in-app notifications.
// ============================================================
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {}

  async notify(
    userId: number,
    title: string,
    message: string,
    type = 'INFO',
    link?: string,
  ) {
    try {
      await this.prisma.notification.create({
        data: { userId, title, message, type, link: link ?? null },
      });
    } catch {
      // Notification failures must never break the main operation.
    }
  }

  async notifyRole(
    role: string,
    title: string,
    message: string,
    type = 'INFO',
    link?: string,
  ) {
    const users = await this.prisma.user.findMany({
      where: { role },
      select: { id: true },
    });
    for (const u of users) {
      await this.notify(u.id, title, message, type, link);
    }
  }
}
