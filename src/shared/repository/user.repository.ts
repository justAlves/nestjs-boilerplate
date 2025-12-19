import { Inject, Injectable } from '@nestjs/common';
import { UserDTO } from '../dto/user.dto';
import {
  type PaginatedResult,
  type PaginationOptions,
  type User,
  type UserWithAccess,
  type UserWithAccessAndPassword,
} from '../types';
import { UserInterfaceRepository } from './interfaces/user.interface.repository';
import { PrismaService } from '@/config/orm';

@Injectable()
export class UserRepository implements UserInterfaceRepository {
  constructor(@Inject(PrismaService) private prisma: PrismaService) {}

  async create(user: UserDTO): Promise<User> {
    const { roles, permissions, ...userData } = user;

    const newUser = await this.prisma.user.create({
      data: {
        ...userData,
        isActive: user.isActive ?? false,
        roles: roles?.length
          ? {
              createMany: {
                data: roles.map((roleId) => ({ roleId })),
              },
            }
          : undefined,
        permissions: permissions?.length
          ? {
              createMany: {
                data: permissions.map((permissionId) => ({ permissionId })),
              },
            }
          : undefined,
        code: '',
        codeExpiresAt: new Date(Date.now() + 1000 * 60 * 10),
      },
      select: {
        id: true,
        email: true,
        cpf: true,
        name: true,
        isActive: true,
        createdAt: true,
        password: true,
        updatedAt: true,
        roles: {
          select: { userId: true, roleId: true },
        },
        permissions: {
          select: { userId: true, permissionId: true },
        },
      },
    });

    return newUser;
  }

  async update(
    id: string,
    user: Partial<UserDTO>,
  ): Promise<Omit<User, 'password'>> {
    const { roles, permissions, ...userData } = user;

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        ...userData,
        roles: roles
          ? {
              deleteMany: {},
              createMany: {
                data: roles.map((roleId) => ({ roleId })),
              },
            }
          : undefined,
        permissions: permissions
          ? {
              deleteMany: {},
              createMany: {
                data: permissions.map((permissionId) => ({ permissionId })),
              },
            }
          : undefined,
      },
      select: {
        id: true,
        email: true,
        cpf: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        roles: {
          select: { userId: true, roleId: true },
        },
        permissions: {
          select: { userId: true, permissionId: true },
        },
      },
    });

    return updatedUser;
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async findById(id: string): Promise<UserWithAccess | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        cpf: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        roles: {
          select: {
            userId: true,
            roleId: true,
            role: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        },
        permissions: {
          select: {
            userId: true,
            permissionId: true,
            permission: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!user) return null;

    return user;
  }

  async findByEmail(email: string): Promise<UserWithAccessAndPassword | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        cpf: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        password: true,
        roles: {
          select: {
            userId: true,
            roleId: true,
            role: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        },
        permissions: {
          select: {
            userId: true,
            permissionId: true,
            permission: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!user) return null;

    return user;
  }

  async findByCPF(cpf: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.prisma.user.findUnique({
      where: { cpf },
      select: {
        id: true,
        email: true,
        cpf: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) return null;

    return user;
  }

  async findAll(
    options?: PaginationOptions,
  ): Promise<PaginatedResult<Omit<User, 'password'>>> {
    const page = Math.max(1, options?.page ?? 1);
    const limit = Math.min(Math.max(1, options?.limit ?? 20), 100);
    const skip = (page - 1) * limit;

    const [total, data] = await this.prisma.$transaction([
      this.prisma.user.count(),
      this.prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          email: true,
          cpf: true,
          name: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return { data, total, page, limit, totalPages };
  }

  async findWithPassword(
    id: string,
  ): Promise<UserWithAccessAndPassword | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        cpf: true,
        name: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        password: true,
        roles: {
          select: {
            userId: true,
            roleId: true,
            role: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        },
        permissions: {
          select: {
            userId: true,
            permissionId: true,
            permission: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!user) return null;

    return user;
  }
}
