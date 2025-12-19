import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ example: 'N3wStr0ngP@ssw0rd' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
