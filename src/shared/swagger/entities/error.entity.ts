import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseEntity {
  @ApiProperty({ example: 401 })
  statusCode: number;

  @ApiProperty({ example: '/auth/login' })
  path: string;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: 'INVALID_CREDENTIALS' })
  message: string;

  @ApiProperty({ example: 'INVALID_CREDENTIALS' })
  code: string;
}
