// appointments/dto.ts - Data shapes for appointment booking.
import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAppointmentDto {
  @IsInt()
  doctorId: number;

  @IsString()
  @IsNotEmpty()
  date: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  timeSlot: string; // e.g. 10:00 AM

  @IsOptional()
  @IsString()
  reason?: string;
}

export class UpdateAppointmentStatusDto {
  @IsString()
  @IsNotEmpty()
  status: string; // PENDING | CONFIRMED | COMPLETED | CANCELLED
}
