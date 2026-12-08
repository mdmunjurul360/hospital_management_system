import { Module } from '@nestjs/common';
import { AmbulanceController, AmbulancePublicController } from './ambulance.controller';
import { AmbulanceService } from './ambulance.service';

@Module({
  controllers: [AmbulancePublicController, AmbulanceController],
  providers: [AmbulanceService],
})
export class AmbulanceModule {}
