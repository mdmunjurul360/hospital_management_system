// ============================================================
// beds.controller.ts - Routes for bed management.
//   GET    /beds              -> all beds (any logged-in user)
//   POST   /beds              -> add bed (ADMIN)
//   POST   /beds/transfer     -> move patient to another bed (ADMIN)
//   PATCH  /beds/:id/status   -> set FREE/CLEANING (ADMIN)
//   PATCH  /beds/:id          -> update bed (ADMIN)
//   DELETE /beds/:id          -> delete bed (ADMIN)
// ============================================================
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BedsService } from './beds.service';
import { CreateBedDto, TransferPatientDto, UpdateBedDto, UpdateBedStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('beds')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BedsController {
  constructor(private bedsService: BedsService) {}

  @Get()
  findAll() {
    return this.bedsService.findAll();
  }

  @Post('transfer')
  @Roles('ADMIN')
  transfer(
    @Body() dto: TransferPatientDto,
    @CurrentUser() user: { id: number; email?: string; role: string },
  ) {
    return this.bedsService.transfer(dto, user);
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateBedDto) {
    return this.bedsService.create(dto);
  }

  @Patch(':id/status')
  @Roles('ADMIN')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBedStatusDto,
  ) {
    return this.bedsService.updateStatus(id, dto.status);
  }

  @Patch(':id')
  @Roles('ADMIN')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateBedDto) {
    return this.bedsService.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.bedsService.remove(id);
  }
}
