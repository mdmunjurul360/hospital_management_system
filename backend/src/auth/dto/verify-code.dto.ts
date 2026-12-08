// verify-code.dto.ts - Email + the 6-digit code sent to that email.
import { IsEmail, IsString, Length, Matches } from 'class-validator';

export class VerifyCodeDto {
  @IsEmail()
  email: string;

  @IsString()
  @Length(6, 6)
  @Matches(/^\d{6}$/, { message: 'Code must be 6 digits' })
  code: string;
}
