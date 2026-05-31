export type MembershipType = 'silver' | 'gold' | 'platinum';

export interface Affiliate {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  email: string;
  membershipType: MembershipType;
}
