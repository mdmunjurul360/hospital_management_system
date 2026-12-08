// monitoring/dto.ts - Data shapes for patient monitoring.
import { IsInt, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateVitalDto {
  @IsInt()
  patientId: number;

  @IsInt()
  heartRate: number;

  @IsInt()
  spo2: number;

  @IsNumber()
  temperature: number;

  @IsString()
  @IsNotEmpty()
  bloodPressure: string; // e.g. "120/80"
}
