import { Inject, Injectable } from '@nestjs/common';
import { RefreshTokenInterfaceRepository } from './interfaces/refresh-token.interface.repository';
import { PrismaService } from '@/config/orm';
import { RefreshToken } from '../types';

@Injectable()
export class RefreshTokenRepository implements RefreshTokenInterfaceRepository {
  constructor(
    @Inject(PrismaService)
    private readonly prismaService: PrismaService,
  ) {}

  async create(
    userId: string,
    tokenHash: string,
    expireAt: Date,
  ): Promise<void> {
    await this.prismaService.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt: expireAt,
      },
    });
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    const refreshToken = await this.prismaService.refreshToken.findUnique({
      where: { tokenHash },
    });

    return refreshToken;
  }

  async deleteByTokenHash(tokenHash: string): Promise<void> {
    // Implementation to delete a refresh token by its hash
  }

  async deleteByUserId(userId: string): Promise<void> {
    // Implementation to delete all refresh tokens associated with a user
  }

  async revoke(id: string, revoke: boolean): Promise<void> {
    await this.prismaService.refreshToken.update({
      where: { id },
      data: { revokedAt: revoke ? new Date() : null },
    });
  }
}
