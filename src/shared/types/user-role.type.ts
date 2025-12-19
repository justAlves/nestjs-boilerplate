import type { Role } from './role.type';
import type { User } from './user.type';

export interface UserRole {
  userId: string;
  roleId: number;
  user?: User;
  role?: Role;
}
