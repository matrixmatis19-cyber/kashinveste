export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  country_code: string;
  currency: string;
  balance: number;
  referral_code: string;
  referred_by?: string;
  total_earned: number;
  joined_at: string;
  status: 'active' | 'suspended' | 'warned';
  warning_count: number;
  first_deposit_made: boolean;
  is_admin?: boolean;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  earn_rate: number; // percent
  earn_period: 'daily' | 'weekly';
  image_url: string;
  status: 'approved' | 'pending' | 'rejected';
  created_at: string;
  total_invested: number;
  investors_count: number;
}

export interface Investment {
  id: string;
  user_id: string;
  product_id: string;
  product_title: string;
  amount: number;
  earn_rate: number;
  earn_period: 'daily' | 'weekly';
  started_at: string;
  last_payout: string;
  total_earned: number;
  status: 'active' | 'completed';
}

export interface WalletTransaction {
  id: string;
  user_id: string;
  type: 'deposit' | 'withdrawal' | 'investment' | 'earnings' | 'referral' | 'claim_code' | 'credit' | 'deduct' | 'affiliate';
  amount: number;
  balance_after: number;
  description: string;
  created_at: string;
  status?: string;
}

export interface WalletDeposit {
  id: string;
  user_id: string;
  reference: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'amount_mismatch';
  phone?: string;
  operator?: string;
  country_code?: string;
  transaction_id?: string;
  created_at: string;
}

export interface Withdrawal {
  id: string;
  user_id: string;
  user_name: string;
  amount: number;
  currency: string;
  phone: string;
  operator: string;
  status: 'pending' | 'approved' | 'declined';
  created_at: string;
  processed_at?: string;
}

export interface Notification {
  id: string;
  user_id: string;
  target: 'user' | 'all';
  type: string;
  title: string;
  body: string;
  created_at: string;
  read: boolean;
}

export interface Ticket {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  subject: string;
  status: 'open' | 'closed';
  created_at: string;
  messages: TicketMessage[];
}

export interface TicketMessage {
  id: string;
  ticket_id: string;
  sender: 'user' | 'admin';
  sender_name: string;
  message: string;
  created_at: string;
}

export interface DiscountCode {
  id: string;
  code: string;
  discount_percent: number;
  amount?: number; // for claim cash codes
  is_claim_code: boolean;
  is_active: boolean;
  max_uses: number;
  used_count: number;
  valid_until?: string;
  created_at: string;
}

export interface AffiliateLink {
  id: string;
  referrer_id: string;
  referrer_name: string;
  referred_id?: string;
  referred_name?: string;
  clicks: number;
  earnings: number;
  created_at: string;
}

export interface NewsUpdate {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'image' | 'video';
  media_url?: string;
  created_at: string;
}

export interface Proof {
  id: string;
  title: string;
  description: string;
  image_url: string;
  created_at: string;
}

export interface Country {
  code: string;
  name: string;
  currency: string;
}

export const SUPPORTED_COUNTRIES: Country[] = [
  { code: 'CM', name: 'Cameroon', currency: 'XAF' },
  { code: 'SN', name: 'Senegal', currency: 'XOF' },
  { code: 'CI', name: 'Côte d\'Ivoire', currency: 'XOF' },
  { code: 'BF', name: 'Burkina Faso', currency: 'XOF' },
  { code: 'BJ', name: 'Benin', currency: 'XOF' },
  { code: 'TG', name: 'Togo', currency: 'XOF' },
  { code: 'GA', name: 'Gabon', currency: 'XAF' },
  { code: 'TD', name: 'Chad', currency: 'XAF' },
  { code: 'NE', name: 'Niger', currency: 'XOF' },
  { code: 'ML', name: 'Mali', currency: 'XOF' },
  { code: 'CG', name: 'Congo', currency: 'XAF' },
  { code: 'CF', name: 'Central African Republic', currency: 'XAF' },
  { code: 'GQ', name: 'Equatorial Guinea', currency: 'XAF' },
  { code: 'GW', name: 'Guinea-Bissau', currency: 'XOF' },
];

export const OPERATORS = ['MTN', 'Orange', 'Moov', 'Airtel', 'Vodafone', 'Free', 'Wave'];