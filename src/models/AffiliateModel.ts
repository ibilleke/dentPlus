import prisma from '../database/prisma';

export type MembershipType = 'silver' | 'gold' | 'platinum';

export interface Affiliate {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  membershipType: MembershipType;
}

// Porcentaje de descuento por tipo de membresía
const DISCOUNTS: Record<MembershipType, number> = {
  silver: 0.05,
  gold: 0.10,
  platinum: 0.20,
};

export const AffiliateModel = {
  getAll(userId: number): Promise<Affiliate[]> {
    return prisma.affiliate.findMany({ where: { userId } }) as Promise<Affiliate[]>;
  },

  getById(id: number, userId: number): Promise<Affiliate | null> {
    return prisma.affiliate.findFirst({ where: { id, userId } }) as Promise<Affiliate | null>;
  },

  create(data: Omit<Affiliate, 'id' | 'userId'>, userId: number): Promise<Affiliate> {
    return prisma.affiliate.create({ data: { ...data, userId } }) as Promise<Affiliate>;
  },

  async update(id: number, data: Omit<Affiliate, 'id' | 'userId'>, userId: number): Promise<Affiliate | null> {
    const existing = await prisma.affiliate.findFirst({ where: { id, userId } });
    if (!existing) return null;
    return prisma.affiliate.update({ where: { id }, data }) as Promise<Affiliate>;
  },

  async delete(id: number, userId: number): Promise<boolean> {
    const existing = await prisma.affiliate.findFirst({ where: { id, userId } });
    if (!existing) return false;
    await prisma.affiliate.delete({ where: { id } });
    return true;
  },

  calculateDiscount(membershipType: MembershipType, amount: number): { discount: number; finalPrice: number } {
    const discount = DISCOUNTS[membershipType];
    return {
      discount: discount * 100,
      finalPrice: Math.round(amount * (1 - discount)),
    };
  },
};
