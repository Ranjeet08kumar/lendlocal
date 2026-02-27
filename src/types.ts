export interface Listing {
  id: number;
  name: string;
  role: 'lender' | 'borrower';
  location: string;
  amount: number;
  interest_rate: number;
  description: string;
  created_at: string;
}

export type UserRole = 'lender' | 'borrower';
