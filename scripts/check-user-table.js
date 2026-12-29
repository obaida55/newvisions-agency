const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const info = await prisma.$queryRawUnsafe('PRAGMA table_info(User);');
  console.log('Columns in User table:');
  console.log(info);
}

main().catch(console.error).finally(() => prisma.$disconnect());
