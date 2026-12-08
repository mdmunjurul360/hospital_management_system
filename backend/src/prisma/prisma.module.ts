// ============================================================
// prisma.module.ts - Makes PrismaService available to all
// other modules (marked @Global so we import it only once).
// ============================================================
import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
