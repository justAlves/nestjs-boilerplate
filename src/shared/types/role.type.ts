import type { RolePermission } from './role-permission.type';
import type { UserRole } from './user-role.type';

export interface Role {
  id: number;
  code: string;
  name: string;
  users?: UserRole[];
  permissions?: RolePermission[];
}
