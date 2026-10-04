import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Check if any users exist
  const userCount = await prisma.user.count();

  if (userCount === 0) {
    // Create default admin user
    const defaultEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@localzet.com';
    const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';

    const hashedPassword = await bcrypt.hash(defaultPassword, 10);

    const admin = await prisma.user.create({
      data: {
        email: defaultEmail,
        password: hashedPassword,
        role: 'ADMIN',
      },
    });

    console.log('✅ Default admin user created:');
    console.log(`   Email: ${defaultEmail}`);
    console.log(`   Password: ${defaultPassword}`);
    console.log(`   ⚠️  Please change the password after first login!`);
  } else {
    console.log('ℹ️  Users already exist, skipping seed');
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


