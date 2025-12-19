import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RoleEntity {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 'admin' })
  code: string;

  @ApiProperty({ example: 'Administrator' })
  name: string;
}

export class PermissionEntity {
  @ApiProperty({ example: 10 })
  id: number;

  @ApiProperty({ example: 'user.read' })
  code: string;

  @ApiProperty({ example: 'Read users' })
  name: string;
}

export class UserRoleLinkEntity {
  @ApiProperty({ example: 'e7f2f1b7-9a7d-4f8f-9f2f-6a1b4c3d2e1f' })
  userId: string;

  @ApiProperty({ example: 1 })
  roleId: number;
}

export class UserPermissionLinkEntity {
  @ApiProperty({ example: 'e7f2f1b7-9a7d-4f8f-9f2f-6a1b4c3d2e1f' })
  userId: string;

  @ApiProperty({ example: 10 })
  permissionId: number;
}

export class UserRoleEntity extends UserRoleLinkEntity {
  @ApiPropertyOptional({ type: RoleEntity })
  role?: RoleEntity;
}

export class UserPermissionEntity extends UserPermissionLinkEntity {
  @ApiPropertyOptional({ type: PermissionEntity })
  permission?: PermissionEntity;
}

export class UserBaseEntity {
  @ApiProperty({ example: 'e7f2f1b7-9a7d-4f8f-9f2f-6a1b4c3d2e1f' })
  id: string;

  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiProperty({ example: 'john.doe@example.com' })
  email: string;

  @ApiProperty({ example: '123.456.789-09' })
  cpf: string;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-01-02T00:00:00.000Z' })
  updatedAt: Date;
}

export class UserWithLinksEntity extends UserBaseEntity {
  @ApiProperty({ type: [UserRoleLinkEntity] })
  roles: UserRoleLinkEntity[];

  @ApiProperty({ type: [UserPermissionLinkEntity] })
  permissions: UserPermissionLinkEntity[];
}

export class UserWithAccessEntity extends UserBaseEntity {
  @ApiProperty({ type: [UserRoleEntity] })
  roles: UserRoleEntity[];

  @ApiProperty({ type: [UserPermissionEntity] })
  permissions: UserPermissionEntity[];
}

export class UserWithPasswordEntity extends UserWithLinksEntity {
  @ApiProperty({ example: '$2b$10$41xD6rJpZzT2TjKrbE3kMeW7N8fY7yJpU4KZb8sS2xHcFQeT0cQ8m' })
  password: string;
}

export class UserListItemEntity extends UserBaseEntity {}

export class PaginatedUsersEntity {
  @ApiProperty({ type: [UserListItemEntity] })
  data: UserListItemEntity[];

  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;
}
