import type { RolePermission } from './role-permission.type';
import type { UserPermission } from './user-permission.type';

export interface Permission {
  id: number;
  code: string;
  name: string;
  roles?: RolePermission[];
  users?: UserPermission[];
}
