// ambulance/dto.ts - Data shapes for ambulance bookings.
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAmbulanceDto {
  @IsString()
  @IsNotEmpty()
  patientName: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsNotEmpty()
  pickupAddress: string;

  @IsOptional()
  @IsString()
  destination?: string;

  @IsString()
  @IsNotEmpty()
  date: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  time: string; // e.g. 10:30 AM

  @IsOptional()
  @IsString()
  note?: string;
}

export class UpdateAmbulanceStatusDto {
  @IsString()
  @IsNotEmpty()
  status: string; // PENDING | CONFIRMED | COMPLETED | CANCELLED
}
