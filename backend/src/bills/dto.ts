// bills/dto.ts - Data shapes for bills.
import { IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateBillDto {
  @IsInt()
  patientId: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsString()
  items?: string; // JSON string with line items
}

export class PayBillDto {
  @IsNumber()
  @Min(0.01)
  amount: number;
}
