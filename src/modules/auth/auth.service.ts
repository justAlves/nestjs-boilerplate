import { ErrorCodes } from '@/common/constants/exception.enum';
import { BadRequest, Unauthorized } from '@/common/utils/exceptions';
import { Inject, Injectable } from '@nestjs/common';
import { UserDTO } from '@shared/dto/user.dto';
import { type UserInterfaceRepository } from '@shared/repository/interfaces/user.interface.repository';
import { UserRepository } from '@shared/repository/user.repository';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomUUID } from 'node:crypto';
import { RefreshTokenInterfaceRepository } from '@/shared/repository/interfaces/refresh-token.interface.repository';
import { RefreshTokenRepository } from '@/shared/repository/refresh-token.repository';
import { ForgotPasswordDto } from './dto/forgotPassword.dto';
import { generateOTP } from '@/common/utils/otp-generator';
import { Mail } from '@/config/mail';
import { ForgotPasswordRepository } from '@/shared/repository/forgot-password.repository';
import { ForgotPasswordInterfaceRepository } from '@/shared/repository/interfaces/forgot-password.interface.repository';
import { forgotPasswordTemplate } from '@/common/templates/forgot-password.template';

const ACCESS_TTL_SECONDS = 60 * 10; // 10 min
const REFRESH_TTL_DAYS = 14;
const FORGOT_PASSWORD_TOKEN_EXPIRES_IN = 60 * 15; //

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(UserRepository)
    private readonly userRepository: UserInterfaceRepository,
    @Inject(JwtService)
    private readonly jwtService: JwtService,
    @Inject(RefreshTokenRepository)
    private readonly refreshTokenRepository: RefreshTokenInterfaceRepository,
    @Inject(ForgotPasswordRepository)
    private readonly forgotPasswordRepository: ForgotPasswordInterfaceRepository,
    private readonly mail: Mail,
  ) {}

  async register(data: UserDTO) {
    const existsByEmail = await this.userRepository.findByEmail(data.email);

    if (existsByEmail) {
      throw new BadRequest(ErrorCodes.USER_EMAIL_DUPLICATE);
    }

    const existsByCpf = await this.userRepository.findByCPF(data.cpf);

    if (existsByCpf) {
      throw new BadRequest(ErrorCodes.USER_CPF_DUPLICATE);
    }

    const hashPassword = await bcrypt.hash(data.password, 10);

    const user = await this.userRepository.create({
      email: data.email,
      cpf: data.cpf,
      name: data.name,
      password: hashPassword,
      permissions: data.permissions || [],
      roles: data.roles || [],
      isActive: data.isActive || false,
    });
    return user;
  }

  async login(email: string, password: string) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new Unauthorized(ErrorCodes.INVALID_CREDENTIALS);

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) throw new Unauthorized(ErrorCodes.INVALID_CREDENTIALS);

    return this.issueTokens(user.id, user.email);
  }

  async issueTokens(userId: string, email: string) {
    const user = await this.userRepository.findById(userId);
    const roles =
      user?.roles
        ?.map((r) => r.role?.code)
        .filter((code): code is string => Boolean(code)) ?? [];
    const permissions =
      user?.permissions
        ?.map((p) => p.permission?.code)
        .filter((code): code is string => Boolean(code)) ?? [];

    const accessToken = await this.jwtService.signAsync(
      { sub: userId, email, roles, permissions },
      { expiresIn: ACCESS_TTL_SECONDS, secret: process.env.JWT_SECRET! },
    );

    const refreshToken = randomUUID();
    const tokenHash = hashToken(refreshToken);

    const expireAt = new Date();
    expireAt.setDate(expireAt.getDate() * REFRESH_TTL_DAYS);

    await this.refreshTokenRepository.create(userId, tokenHash, expireAt);

    return { accessToken, refreshToken };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const user = await this.userRepository.findByEmail(dto.email);

    if (!user) {
      return;
    }

    const token = generateOTP();

    await this.forgotPasswordRepository.create(token, user.id);

    const template = forgotPasswordTemplate(token);

    await this.mail.sendEmail({
      to: [user.email],
      subject: 'Esqueceu sua senha? Fique tranquilo!',
      body: template,
    });
  }

  async validateToken(token: string) {
    const row = await this.forgotPasswordRepository.findByCode(token);

    if (!row.active) {
      if (row.reason === 'expired') {
        throw new Unauthorized(ErrorCodes.EXPIRED_TOKEN);
      }
      throw new Unauthorized(ErrorCodes.INVALID_TOKEN);
    }

    await this.forgotPasswordRepository.use(row.id);

    const resetToken = await this.jwtService.signAsync(
      {
        id: row.userId,
      },
      {
        expiresIn: '15m',
        secret: process.env.RESET_SECRET,
      },
    );

    return {
      token: resetToken,
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const decoded = await this.jwtService.verifyAsync(token, {
      secret: process.env.RESET_SECRET,
    });

    const user = await this.userRepository.findById(decoded.id);
    if (!user) {
      throw new Unauthorized(ErrorCodes.INVALID_TOKEN);
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await this.userRepository.update(user.id, { password: hashedPassword });

    return {
      message: 'Password reset successfully',
    };
  }

  async refresh(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);

    const row = await this.refreshTokenRepository.findByTokenHash(tokenHash);

    if (!row || row.revokedAt) {
      throw new Unauthorized(ErrorCodes.INVALID_REFRESH_TOKEN);
    }

    if (new Date(row.expiresAt).getTime() < Date.now()) {
      throw new Unauthorized(ErrorCodes.INVALID_REFRESH_TOKEN);
    }

    await this.refreshTokenRepository.revoke(row.id, true);

    const user = await this.userRepository.findById(row.userId);
    if (!user) {
      throw new Unauthorized(ErrorCodes.INVALID_REFRESH_TOKEN);
    }
    const roles =
      user.roles
        ?.map((r) => r.role?.code)
        .filter((code): code is string => Boolean(code)) ?? [];
    const permissions =
      user.permissions
        ?.map((p) => p.permission?.code)
        .filter((code): code is string => Boolean(code)) ?? [];

    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email, roles, permissions },
      { expiresIn: ACCESS_TTL_SECONDS, secret: process.env.JWT_SECRET! },
    );

    const newRefreshToken = randomUUID();
    const newTokenHash = hashToken(newRefreshToken);

    const newExpireAt = new Date();
    newExpireAt.setDate(newExpireAt.getDate() * REFRESH_TTL_DAYS);

    await this.refreshTokenRepository.create(
      user.id,
      newTokenHash,
      newExpireAt,
    );

    return { accessToken, refreshToken: newRefreshToken };
  }
}
