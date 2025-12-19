import { UserInterfaceRepository } from '@/shared/repository/interfaces/user.interface.repository';
import { UserRepository } from '@/shared/repository/user.repository';
import { Inject, Injectable } from '@nestjs/common';
import { UpdateUserDTO } from './dto/update-user.dto';
import { UpdatePasswordDTO } from './dto/update-password.dto';
import { NotFound, Unauthorized } from '@/common/utils/exceptions';
import { ErrorCodes } from '@/common/constants/exception.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @Inject(UserRepository)
    private readonly userRepository: UserInterfaceRepository,
  ) {}

  async getById(id: string) {
    return await this.userRepository.findById(id);
  }

  async findAll() {
    return await this.userRepository.findAll();
  }

  async update(id: string, data: Partial<UpdateUserDTO>) {
    return await this.userRepository.update(id, data);
  }

  async updatePassword(id: string, data: UpdatePasswordDTO) {
    const user = await this.userRepository.findWithPassword(id);

    if (!user) throw new NotFound(ErrorCodes.USER_NOT_FOUND);

    const passwordMatch = await bcrypt.compare(data.oldPassword, user.password);
    if (!passwordMatch) throw new Unauthorized(ErrorCodes.INVALID_CREDENTIALS);

    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    return await this.userRepository.update(user.id, {
      password: hashedPassword,
    });
  }

  async delete(id: string) {
    return await this.userRepository.delete(id);
  }
}
