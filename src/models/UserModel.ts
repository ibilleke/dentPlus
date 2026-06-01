import prisma from '../database/prisma';
import { User } from '../types/User';

export const UserModel = {
  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  create(name: string, email: string, hashedPassword: string): Promise<User> {
    return prisma.user.create({ data: { name, email, password: hashedPassword } });
  },
};
