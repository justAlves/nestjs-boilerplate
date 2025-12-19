import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class UpdatePasswordDTO {
  @ApiProperty({ example: 'OldP@ssw0rd' })
  @IsString()
  @IsNotEmpty()
  oldPassword: string;

  @ApiProperty({ example: 'N3wStr0ngP@ssw0rd' })
  @IsString()
  @IsNotEmpty()
  newPassword: string;
}
