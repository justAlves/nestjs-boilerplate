import { ApiProperty } from '@nestjs/swagger';

export class TokenPairEntity {
  @ApiProperty({
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLWlkIn0.abc123',
  })
  accessToken: string;

  @ApiProperty({ example: '4f6a8f86-2f2a-4d8f-8c7e-7f1d1d2a3b4c' })
  refreshToken: string;
}

export class ResetTokenEntity {
  @ApiProperty({
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6InVzZXItaWQifQ.def456',
  })
  token: string;
}

export class MessageEntity {
  @ApiProperty({ example: 'Password reset successfully' })
  message: string;
}
