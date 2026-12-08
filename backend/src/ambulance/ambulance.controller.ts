// ============================================================
// ambulance.controller.ts
//   POST  /ambulance             -> PUBLIC booking request
//   GET   /ambulance             -> all (ADMIN, OWNER)
//   PATCH /ambulance/:id/status  -> (ADMIN)
// The public POST lives in its own controller without guards;
// the admin routes use JwtAuthGuard + RolesGuard.
// ============================================================
import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AmbulanceService } from './ambulance.service';
import { CreateAmbulanceDto, UpdateAmbulanceStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('ambulance')
export class AmbulancePublicController {
  constructor(private ambulanceService: AmbulanceService) {}

  @Post()
  create(@Body() dto: CreateAmbulanceDto) {
    return this.ambulanceService.create(dto);
  }
}

@Controller('ambulance')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AmbulanceController {
  constructor(private ambulanceService: AmbulanceService) {}

  @Get()
  @Roles('ADMIN', 'OWNER')
  findAll() {
    return this.ambulanceService.findAll();
  }

  @Patch(':id/status')
  @Roles('ADMIN')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAmbulanceStatusDto,
  ) {
    return this.ambulanceService.updateStatus(id, dto.status);
  }
}
