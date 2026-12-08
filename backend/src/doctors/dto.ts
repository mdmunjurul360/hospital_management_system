// ============================================================
// doctors/dto.ts - Data shapes for creating/updating a doctor.
// When admin creates a doctor, we also create a login account
// (User) for that doctor at the same time.
// ============================================================
import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateDoctorDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  department: string;

  @IsString()
  @IsNotEmpty()
  specialization: string;

  @IsString()
  @IsNotEmpty()
  qualification: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  consultationFee?: number;

  @IsOptional()
  @IsString()
  phone?: string;
}

// Update uses the same fields, but all are optional.
export class UpdateDoctorDto extends PartialType(CreateDoctorDto) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
