import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prismaClientSingleton = () => {
  return new PrismaClient();
};

const globalForPrisma = global;
const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

export { prisma };

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function connectToDatabase() {
  // Use a global variable to ensure we only seed once during the app's lifecycle
  if (globalForPrisma.isSeeded) {
    return prisma;
  }

  try {
    await seedDatabase();
    globalForPrisma.isSeeded = true;
  } catch (e) {
    console.error('Database connection or seeding failed:', e.message);
  }
  return prisma;
}

async function seedDatabase() {
  try {
    const adminUser = await prisma.user.findUnique({
      where: { username: 'admin' }
    });
    
    let adminId;
    if (!adminUser) {
      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync('123456', salt);
      const newAdmin = await prisma.user.create({
        data: {
          username: 'admin',
          password: hashedPassword,
        }
      });
      adminId = newAdmin.id;
    } else {
      adminId = adminUser.id;
    }

    const itemCount = await prisma.item.count();
    if (itemCount === 0) {
      const seedData = [
        { name: 'Spicy Chicken Burger', price: 150, description: 'Crispy fried chicken patty with spicy mayo.', image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=500', category: 'Fast Food' },
        { name: 'Veggie Pizza', price: 200, description: 'Loaded with bell peppers, olives, and mozzarella.', image_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&q=80&w=500', category: 'Fast Food' },
        { name: 'Cold Coffee', price: 80, description: 'Refreshing iced coffee with a touch of vanilla.', image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=500', category: 'Beverages' },
        { name: 'Masala Fries', price: 90, description: 'Crispy fries tossed in special Indian spices.', image_url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&q=80&w=500', category: 'Snacks' }
      ];

      for (const item of seedData) {
        await prisma.item.create({
          data: { ...item, user_id: adminId }
        });
      }
    }
  } catch (error) {
    // console.error('Error seeding database:', error);
  }
}
