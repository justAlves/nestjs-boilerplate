import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateUserDTO {
  @ApiPropertyOptional({ example: 'john.doe@example.com' })
  @IsString()
  @IsOptional()
  email: string;

  @ApiPropertyOptional({ example: 'John Doe' })
  @IsString()
  @IsOptional()
  name: string;

  @ApiPropertyOptional({ example: 'Str0ngP@ssw0rd' })
  @IsString()
  @IsOptional()
  password: string;

  @ApiPropertyOptional({ example: '123.456.789-09' })
  @IsString()
  @IsOptional()
  @Matches(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/, {
    message: 'CPF deve estar no formato "123.456.789-09"',
  })
  cpf: string;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isActive: boolean;

  @ApiPropertyOptional({ example: [1, 2] })
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  @IsOptional()
  roles: number[];

  @ApiPropertyOptional({ example: [3, 4] })
  @IsArray()
  @Type(() => Number)
  @IsInt({ each: true })
  @IsOptional()
  permissions: number[];
}
