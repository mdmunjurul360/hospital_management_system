// bloodbank/dto.ts - Data shapes for blood bank.
import { IsInt, Min } from 'class-validator';

export class UpdateBloodStockDto {
  @IsInt()
  @Min(0)
  units: number;
}
