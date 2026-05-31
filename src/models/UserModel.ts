import prisma from '../database/prisma';
import { hashPassword, comparePassword } from '../utils/hash';
import { User } from '../types/User';

export const UserModel = {
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  async create(name: string, email: string, password: string): Promise<User> {
    const hashed = await hashPassword(password);
    return prisma.user.create({ data: { name, email, password: hashed } });
  },

  validatePassword(plain: string, hashed: string): Promise<boolean> {
    return comparePassword(plain, hashed);
  },
};
