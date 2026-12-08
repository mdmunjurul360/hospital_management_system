// beds/dto.ts - Data shapes for bed management.
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateBedDto {
  @IsString()
  @IsNotEmpty()
  label: string; // e.g. ICU-01

  @IsString()
  @IsNotEmpty()
  type: string; // GENERAL | ICU | EMERGENCY | CABIN | OT

  @IsString()
  @IsNotEmpty()
  ward: string; // e.g. ICU Ward

  @IsOptional()
  @IsBoolean()
  isOccupied?: boolean;

  @IsOptional()
  @IsString()
  status?: string; // FREE | OCCUPIED | CLEANING

  @IsOptional()
  @IsInt()
  @Min(0)
  dailyCharge?: number;
}

export class UpdateBedDto extends PartialType(CreateBedDto) {}

export class UpdateBedStatusDto {
  @IsString()
  @IsNotEmpty()
  status: string; // FREE | CLEANING (OCCUPIED is set by admit/transfer only)
}

export class TransferPatientDto {
  @IsInt()
  patientId: number;

  @IsInt()
  toBedId: number;
}
