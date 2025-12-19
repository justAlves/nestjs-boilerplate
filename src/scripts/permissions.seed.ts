import * as colors from 'colors';
import { PrismaClient } from '../../prisma/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

type SeedPermission = {
  code: string;
  name: string;
};

const prisma = new PrismaClient({
  adapter: new PrismaPg({ url: process.env.DATABASE_URL }),
});

const permissions: SeedPermission[] = [
  {
    code: 'get_all_users',
    name: 'Get All Users',
  },
];

const seedPermissions = async () => {
  console.log(colors.bold.cyan('\n🌱  Seeding permissions...\n'));

  for (const permission of permissions) {
    await prisma.permission.upsert({
      where: { code: permission.code },
      update: permission,
      create: permission,
    });

    console.log(colors.green(`✔️  ${permission.name} (${permission.code})`));
  }

  console.log(colors.bold.green('\n✅  Permissions ready!'));
};

seedPermissions()
  .catch((error) => {
    console.error(colors.red('\n❌  Failed to seed permissions'));
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    console.log(colors.gray('🛑  Prisma disconnected\n'));
  });
