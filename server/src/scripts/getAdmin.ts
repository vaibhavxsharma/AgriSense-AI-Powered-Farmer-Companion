import { prisma } from '../config/database';
import bcrypt from 'bcryptjs';

(async () => {
  let admin = await prisma.admin.findFirst();
  if (!admin) {
    console.log('No admin found. Creating a default admin...');
    const password_hash = await bcrypt.hash('admin123', 10);
    admin = await prisma.admin.create({
      data: {
        email: 'admin@krishi.gov.in',
        password_hash,
        name: 'Govt Admin',
        role: 'admin'
      }
    });
    console.log('Admin created successfully.');
  }
  
  console.log('--- ADMIN CREDENTIALS ---');
  console.log('Email:', admin.email);
  console.log('Password (if just created): admin123');
  console.log('-------------------------');
})();
