import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../../users/user.entity';

export async function seedAdmin(dataSource: DataSource): Promise<void> {
  console.log('🌱 seedAdmin called');
  const userRepository = dataSource.getRepository(User);

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME;

  // ✅ Guard — don't seed if env vars are missing
  if (!adminEmail || !adminPassword || !adminName) {
    console.warn('⚠️  Admin seed skipped — ADMIN_EMAIL, ADMIN_PASSWORD or ADMIN_NAME missing in .env');
    return;
  }

  // ✅ Skip if admin already exists
  const existingAdmin = await userRepository.findOne({
    where: { email: adminEmail }
  });

  if (existingAdmin) {
    console.log(`ℹ️  Admin "${adminEmail}" already exists, skipping seed`);
    return;
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const admin = userRepository.create({
    email: adminEmail,
    password: hashedPassword,
    name: adminName,
    role: UserRole.ADMIN,
    isActive: true
  });

  await userRepository.save(admin);
  console.log(`✅ Admin user "${adminEmail}" created successfully`);
}
