// lab/dto.ts - Data shapes for lab module.
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateLabOrderDto {
  @IsInt()
  patientId: number;

  @IsInt()
  testId: number;
}

export class UpdateLabStatusDto {
  @IsString()
  @IsNotEmpty()
  status: string; // ORDERED | SAMPLE_COLLECTED | COMPLETED | CANCELLED
}

export class UpdateLabResultDto {
  @IsString()
  @IsNotEmpty()
  result: string;

  @IsOptional()
  @IsString()
  resultNote?: string;
}
