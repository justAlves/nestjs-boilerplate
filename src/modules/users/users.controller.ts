import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Req,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { Roles } from '@/common/decorators/roles.decorator';
import { Unauthorized } from '@/common/utils/exceptions';
import { ErrorCodes } from '@/common/constants/exception.enum';
import { UpdateUserDTO } from './dto/update-user.dto';
import { UpdatePasswordDTO } from './dto/update-password.dto';
import { ErrorResponseEntity } from '@/shared/swagger/entities/error.entity';
import {
  PaginatedUsersEntity,
  UserWithAccessEntity,
  UserWithLinksEntity,
} from '@/shared/swagger/entities/user.entity';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiOkResponse({
    description: 'User retrieved successfully',
    type: UserWithAccessEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'User not authenticated or not found',
    type: ErrorResponseEntity,
  })
  async getMe(@Req() req: any) {
    const user = await this.usersService.getById(req.user.userId);
    if (!user) throw new Unauthorized(ErrorCodes.USER_NOT_FOUND);
    return user;
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiOkResponse({
    description: 'User updated successfully',
    type: UserWithLinksEntity,
  })
  @ApiBadRequestResponse({
    description: 'Invalid payload',
    type: ErrorResponseEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'User not authenticated or not found',
    type: ErrorResponseEntity,
  })
  async updateMe(@Req() req: any, @Body() data: Partial<UpdateUserDTO>) {
    const user = await this.usersService.getById(req.user.userId);
    if (!user) throw new Unauthorized(ErrorCodes.USER_NOT_FOUND);
    return await this.usersService.update(user.id, data);
  }

  @Patch('password')
  @ApiOperation({ summary: 'Update current user password' })
  @ApiOkResponse({
    description: 'Password updated successfully',
    type: UserWithLinksEntity,
  })
  @ApiBadRequestResponse({
    description: 'Invalid payload',
    type: ErrorResponseEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid credentials',
    type: ErrorResponseEntity,
  })
  @ApiNotFoundResponse({
    description: 'User not found',
    type: ErrorResponseEntity,
  })
  async updatePassword(@Req() req: any, @Body() data: UpdatePasswordDTO) {
    const user = await this.usersService.getById(req.user.userId);
    if (!user) throw new Unauthorized(ErrorCodes.USER_NOT_FOUND);
    return await this.usersService.updatePassword(user.id, data);
  }

  @Patch(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Update user by id (admin only)' })
  @ApiOkResponse({
    description: 'User updated successfully',
    type: UserWithLinksEntity,
  })
  @ApiBadRequestResponse({
    description: 'Invalid payload',
    type: ErrorResponseEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'User not authenticated or not found',
    type: ErrorResponseEntity,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseEntity,
  })
  async updateUser(
    @Param('id') id: string,
    @Body() data: Partial<UpdateUserDTO>,
  ) {
    const user = await this.usersService.getById(id);
    if (!user) throw new Unauthorized(ErrorCodes.USER_NOT_FOUND);
    return await this.usersService.update(user.id, data);
  }

  @Delete('me')
  @ApiOperation({ summary: 'Delete current user account' })
  @ApiOkResponse({
    description: 'User deleted successfully',
  })
  @ApiUnauthorizedResponse({
    description: 'User not authenticated or not found',
    type: ErrorResponseEntity,
  })
  async deleteMe(@Req() req: any) {
    const user = await this.usersService.getById(req.user.userId);
    if (!user) throw new Unauthorized(ErrorCodes.USER_NOT_FOUND);
    return await this.usersService.delete(user.id);
  }

  @Delete(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Delete user by id (admin only)' })
  @ApiOkResponse({
    description: 'User deleted successfully',
  })
  @ApiUnauthorizedResponse({
    description: 'User not authenticated or not found',
    type: ErrorResponseEntity,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseEntity,
  })
  async deleteUser(@Param('id') id: string) {
    const user = await this.usersService.getById(id);
    if (!user) throw new Unauthorized(ErrorCodes.USER_NOT_FOUND);
    return await this.usersService.delete(user.id);
  }

  @Get(':id')
  @Roles('admin')
  @ApiOperation({ summary: 'Get user by id (admin only)' })
  @ApiOkResponse({
    description: 'User retrieved successfully',
    type: UserWithAccessEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'User not authenticated',
    type: ErrorResponseEntity,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseEntity,
  })
  async getById(@Param('id') id: string) {
    return await this.usersService.getById(id);
  }

  @Get()
  @Roles('admin')
  @ApiOperation({ summary: 'List users with pagination (admin only)' })
  @ApiOkResponse({
    description: 'Users retrieved successfully',
    type: PaginatedUsersEntity,
  })
  @ApiUnauthorizedResponse({
    description: 'User not authenticated',
    type: ErrorResponseEntity,
  })
  @ApiForbiddenResponse({
    description: 'Insufficient permissions',
    type: ErrorResponseEntity,
  })
  async findAll() {
    return await this.usersService.findAll();
  }
}
