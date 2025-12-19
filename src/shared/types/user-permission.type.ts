import type { Permission } from './permission.type';
import type { User } from './user.type';

export interface UserPermission {
  userId: string;
  permissionId: number;
  user?: User;
  permission?: Permission;
}
