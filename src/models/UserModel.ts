import prisma from '../database/prisma';
import bcrypt from 'bcryptjs';

interface User {
  id: number;
  name: string;
  email: string;
  password: string;
}

export const UserModel = {
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  async create(name: string, email: string, password: string): Promise<User> {
    const hashed = await bcrypt.hash(password, 10);
    return prisma.user.create({ data: { name, email, password: hashed } });
  },

  validatePassword(plain: string, hashed: string): Promise<boolean> {
    return bcrypt.compare(plain, hashed);
  },
};
