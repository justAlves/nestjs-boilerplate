import {
  type PaginatedResult,
  type PaginationOptions,
  type User,
  type UserWithAccess,
  type UserWithAccessAndPassword,
} from '../../types';
import { UserDTO } from '../../dto/user.dto';

export interface UserInterfaceRepository {
  create(user: UserDTO): Promise<User>;
  update(id: string, user: Partial<UserDTO>): Promise<Omit<User, 'password'>>;
  delete(id: string): Promise<void>;
  findById(id: string): Promise<UserWithAccess | null>;
  findByEmail(email: string): Promise<UserWithAccessAndPassword | null>;
  findByCPF(cpf: string): Promise<Omit<User, 'password'> | null>;
  findAll(
    options?: PaginationOptions,
  ): Promise<PaginatedResult<Omit<User, 'password'>>>;
  findWithPassword(id: string): Promise<UserWithAccessAndPassword | null>;
}
