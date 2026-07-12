import { PrismaClient, TransactionType } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: 'เงินเดือน', type: TransactionType.income, icon: 'FaBriefcase', color: '#10b981', isDefault: true },
  { name: 'รายได้พิเศษ', type: TransactionType.income, icon: 'FaStar', color: '#34d399', isDefault: true },
  { name: 'ค่าอาหาร', type: TransactionType.expense, icon: 'FaUtensils', color: '#f43f5e', isDefault: true },
  { name: 'ค่าเดินทาง', type: TransactionType.expense, icon: 'FaCar', color: '#f59e0b', isDefault: true },
  { name: 'ค่าที่พัก', type: TransactionType.expense, icon: 'FaHome', color: '#8b5cf6', isDefault: true },
  { name: 'บันเทิง', type: TransactionType.expense, icon: 'FaFilm', color: '#ec4899', isDefault: true },
  { name: 'ช้อปปิ้ง', type: TransactionType.expense, icon: 'FaShoppingBag', color: '#06b6d4', isDefault: true },
  { name: 'สุขภาพ', type: TransactionType.expense, icon: 'FaPills', color: '#14b8a6', isDefault: true },
  { name: 'อื่นๆ', type: TransactionType.expense, icon: 'FaBox', color: '#64748b', isDefault: true },
];

async function main() {
  console.log('🌱 Seeding default user and categories...');

  // Create a default test user
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      password: hashedPassword,
      name: 'Test User',
    },
  });

  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.create({
      data: {
        ...cat,
        userId: user.id,
      },
    });
  }

  console.log('✅ Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
