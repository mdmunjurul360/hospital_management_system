// prescriptions/dto.ts - Data shape for writing a prescription.
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreatePrescriptionDto {
  @IsInt()
  patientId: number;

  @IsString()
  @IsNotEmpty()
  diagnosis: string;

  @IsString()
  @IsNotEmpty()
  medicines: string; // one medicine per line, with dose instructions

  @IsOptional()
  @IsString()
  advice?: string;
}
