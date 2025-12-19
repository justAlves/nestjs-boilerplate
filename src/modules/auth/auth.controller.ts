import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDTO } from './dto/login.dto';
import { Public } from '@/common/decorators/public.decorator';
import { ForgotPasswordDto, ResetPasswordDto } from './dto/forgotPassword.dto';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import {
  MessageEntity,
  ResetTokenEntity,
  TokenPairEntity,
} from '@/shared/swagger/entities/auth.entity';
import { UserWithPasswordEntity } from '@/shared/swagger/entities/user.entity';
import { ErrorResponseEntity } from '@/shared/swagger/entities/error.entity';
import { RefreshTokenDto, ValidateTokenDto } from './dto/token.dto';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Public()
  @ApiOperation({
    summary: 'Register a new user',
  })
  @ApiCreatedResponse({
    description: 'User registered successfully',
    type: UserWithPasswordEntity,
  })
  @ApiBadRequestResponse({
    description: 'Email or CPF already in use',
    type: ErrorResponseEntity,
  })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @Public()
  @ApiOperation({ summary: 'Authenticate and issue tokens' })
  @ApiOkResponse({
    description: 'Tokens generated successfully',
    type: TokenPairEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid credentials',
    type: ErrorResponseEntity,
  })
  login(@Body() dto: LoginDTO) {
    return this.authService.login(dto.email, dto.password);
  }

  @Post('forgot-password')
  @Public()
  @ApiOperation({ summary: 'Request password reset token' })
  @ApiCreatedResponse({
    description: 'Password reset email queued (if user exists)',
  })
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('forgot-password/validate')
  @Public()
  @ApiOperation({ summary: 'Validate one-time token and issue reset token' })
  @ApiOkResponse({
    description: 'Reset token generated successfully',
    type: ResetTokenEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'Token expired or invalid',
    type: ErrorResponseEntity,
  })
  validate(@Body() dto: ValidateTokenDto) {
    return this.authService.validateToken(dto.token);
  }

  @Post('reset-password')
  @Public()
  @ApiOperation({ summary: 'Reset password using reset token' })
  @ApiOkResponse({
    description: 'Password reset successfully',
    type: MessageEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'Token invalid',
    type: ErrorResponseEntity,
  })
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.password);
  }

  @Post('refresh')
  @Public()
  @ApiOperation({ summary: 'Issue new access token using refresh token' })
  @ApiOkResponse({
    description: 'Tokens refreshed successfully',
    type: TokenPairEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'Refresh token invalid or expired',
    type: ErrorResponseEntity,
  })
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto.refreshToken);
  }
}
