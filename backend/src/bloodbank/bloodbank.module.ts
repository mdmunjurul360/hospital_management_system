import { Module } from '@nestjs/common';
import { BloodbankController, BloodbankPublicController } from './bloodbank.controller';

@Module({
  controllers: [BloodbankPublicController, BloodbankController],
})
export class BloodbankModule {}
