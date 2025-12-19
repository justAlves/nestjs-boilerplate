import type { RefreshToken } from './refresh-token.type';
import type { UserPermission } from './user-permission.type';
import type { UserRole } from './user-role.type';
import type { Role } from './role.type';
import type { Permission } from './permission.type';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  cpf: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  roles?: UserRole[];
  permissions?: UserPermission[];
  refreshTokens?: RefreshToken[];
}

export type UserWithAccess = Omit<User, 'password'> & {
  roles: (UserRole & { role?: Pick<Role, 'id' | 'code' | 'name'> })[];
  permissions: (UserPermission & {
    permission?: Pick<Permission, 'id' | 'code' | 'name'>;
  })[];
};

export type UserWithAccessAndPassword = UserWithAccess & { password: string };
