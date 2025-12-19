import * as colors from 'colors';
import { PrismaClient } from '../../prisma/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

type SeedRole = {
  code: string;
  name: string;
  permissionCodes?: string[];
};

const prisma = new PrismaClient({
  adapter: new PrismaPg({ url: process.env.DATABASE_URL }),
});

const roles: SeedRole[] = [
  {
    code: 'ADMIN',
    name: 'Administrator',
    permissionCodes: ['get_all_users'],
  },
  {
    code: 'USER',
    name: 'User',
    permissionCodes: [],
  },
];

const seedRoles = async () => {
  console.log(colors.bold.cyan('\n🌱  Seeding roles...\n'));

  const existingPermissions = await prisma.permission.findMany({
    select: { id: true, code: true },
  });
  const permissionsByCode = new Map(
    existingPermissions.map((p) => [p.code, p.id]),
  );

  for (const role of roles) {
    const { permissionCodes = [], ...roleData } = role;

    const permissionIds = permissionCodes
      .map((code) => {
        const permissionId = permissionsByCode.get(code);
        if (!permissionId) {
          console.log(
            colors.yellow(`⚠️  Permission not found for code: ${code}`),
          );
        }
        return permissionId;
      })
      .filter((id): id is number => Boolean(id));

    await prisma.role.upsert({
      where: { code: role.code },
      update: {
        ...roleData,
        permissions: permissionIds.length
          ? {
              deleteMany: {},
              create: permissionIds.map((permissionId) => ({
                permission: { connect: { id: permissionId } },
              })),
            }
          : { deleteMany: {} },
      },
      create: {
        ...roleData,
        permissions: permissionIds.length
          ? {
              create: permissionIds.map((permissionId) => ({
                permission: { connect: { id: permissionId } },
              })),
            }
          : undefined,
      },
    });

    const linkedLabel = permissionIds.length
      ? colors.gray(` ↳ permissions linked: ${permissionIds.length}`)
      : colors.gray(' ↳ no permissions linked');

    console.log(colors.green(`✔️  ${role.name} (${role.code})${linkedLabel}`));
  }

  console.log(colors.bold.green('\n✅  Roles ready!'));
};

seedRoles()
  .catch((error) => {
    console.error(colors.red('\n❌  Failed to seed roles'));
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log(colors.gray('🛑  Prisma disconnected\n'));
  });
