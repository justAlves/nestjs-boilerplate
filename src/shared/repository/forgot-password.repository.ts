import { Inject } from '@nestjs/common';
import { ForgotPasswordInterfaceRepository } from './interfaces/forgot-password.interface.repository';
import { PrismaService } from '@/config/orm';

export class ForgotPasswordRepository implements ForgotPasswordInterfaceRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async create(code: string, userId: string): Promise<void> {
    await this.prisma.forgotPassword.create({
      data: {
        code,
        codeExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
        userId,
      },
    });
  }

  async findByCode(code: string): Promise<{
    active: boolean;
    reason?: string;
    id?: number;
    userId?: string;
  }> {
    const forgotPassword = await this.prisma.forgotPassword.findUnique({
      where: {
        code,
      },
    });

    if (!forgotPassword) {
      return {
        active: false,
        reason: 'incorrect',
        id: null,
      };
    }

    if (forgotPassword.codeExpiresAt < new Date()) {
      await this.prisma.forgotPassword.delete({
        where: {
          id: forgotPassword.id,
        },
      });
      return {
        active: false,
        reason: 'expired',
        id: forgotPassword.id,
      };
    }

    return {
      active: true,
      id: forgotPassword.id,
      userId: forgotPassword.userId,
    };
  }

  async use(codeId: number): Promise<void> {
    await this.prisma.forgotPassword.delete({
      where: {
        id: codeId,
      },
    });
  }
}
