import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ValidateTokenDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  @IsNotEmpty()
  token: string;
}

export class RefreshTokenDto {
  @ApiProperty({ example: '4f6a8f86-2f2a-4d8f-8c7e-7f1d1d2a3b4c' })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}
