import { prisma } from '../src/client';

async function main() {
  await prisma.admin.upsert({
    where: { email: 'admin@mome.local' },
    update: {},
    create: {
      email: 'admin@mome.local',
      passwordHash: 'replace-me',
      role: 'owner'
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
