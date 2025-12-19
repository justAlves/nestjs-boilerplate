import type { Permission } from './permission.type';
import type { Role } from './role.type';

export interface RolePermission {
  roleId: number;
  permissionId: number;
  role?: Role;
  permission?: Permission;
}
