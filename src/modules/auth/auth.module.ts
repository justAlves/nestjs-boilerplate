import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserRepository } from '@shared/repository/user.repository';
import { RefreshTokenRepository } from '@/shared/repository/refresh-token.repository';
import { PassportModule } from '@nestjs/passport';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { JwtStrategy } from '@/common/strategies/auth/jwt.strategy';
import { PrismaService } from '@/config/orm';
import 'dotenv/config';
import { ForgotPasswordRepository } from '@/shared/repository/forgot-password.repository';
import { Mail } from '@/config/mail';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secretOrPrivateKey: process.env.JWT_SECRET!,
      signOptions: { expiresIn: '10m' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    UserRepository,
    RefreshTokenRepository,
    JwtStrategy,
    PrismaService,
    JwtService,
    ForgotPasswordRepository,
    Mail,
  ],
})
export class AuthModule {}
