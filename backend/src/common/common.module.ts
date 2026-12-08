// ============================================================
// common.module.ts - Shared services (audit + notifications)
// available to every module without extra imports.
// ============================================================
import { Global, Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { NotificationService } from './notification.service';

@Global()
@Module({
  providers: [AuditService, NotificationService],
  exports: [AuditService, NotificationService],
})
export class CommonModule {}
