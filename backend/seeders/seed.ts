// Run with: node seeders/seed.js
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const seed = async () => {
  const passwordHash = await bcrypt.hash('password123', 10);

  const users = await Promise.all(
    [
      { username: 'alice',  fullName: 'Alice Carter', email: 'alice@clara.dev',  headline: 'Frontend dev' },
      { username: 'bob',    fullName: 'Bob Singh',    email: 'bob@clara.dev',    headline: 'Backend dev' },
      { username: 'clara',  fullName: 'Clara Lee',    email: 'clara@clara.dev',  headline: 'Full-stack dev' },
    ].map((u) =>
      prisma.user.upsert({
        where: { email: u.email },
        update: {},
        create: { ...u, passwordHash, isVerified: true },
      })
    )
  );

  for (const u of users) {
    await prisma.post.create({
      data: { userId: u.id, content: `Hello world from ${u.username}! #PERN #ClaraMedia` },
    });
  }

  console.log('Seed complete. Login with any of:');
  users.forEach((u) => console.log(`  ${u.email} / password123`));
};

seed().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
