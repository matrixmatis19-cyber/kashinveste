// Sophisticated Persistent Storage + State Layer for Kash Invest
import type { 
  User, Product, Investment, WalletTransaction, WalletDeposit, 
  Withdrawal, Notification, Ticket, DiscountCode, AffiliateLink, 
  NewsUpdate, Proof 
} from '../types';

// Keys
const KEYS = {
  CURRENT_USER: 'kash_current_user',
  USERS: 'kash_users',
  PRODUCTS: 'kash_products',
  INVESTMENTS: 'kash_investments',
  TRANSACTIONS: 'kash_transactions',
  DEPOSITS: 'kash_deposits',
  WITHDRAWALS: 'kash_withdrawals',
  NOTIFICATIONS: 'kash_notifications',
  TICKETS: 'kash_tickets',
  DISCOUNT_CODES: 'kash_codes',
  AFFILIATES: 'kash_affiliates',
  NEWS: 'kash_news',
  PROOFS: 'kash_proofs',
};

// Helpers
function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}
function save<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Seed Initial Data
function seedIfEmpty() {
  // Users
  if (!localStorage.getItem(KEYS.USERS)) {
    const seedUsers: User[] = [
      {
        id: 'admin-001', email: 'kashinveste@gmail.com', name: 'Kash Admin',
        phone: '+237699000001', country_code: 'CM', currency: 'XAF',
        balance: 125000, referral_code: 'KASHADMIN', referred_by: undefined,
        total_earned: 48200, joined_at: new Date(Date.now() - 1000*3600*24*180).toISOString(),
        status: 'active', warning_count: 0, first_deposit_made: true, is_admin: true,
      }
    ];
    save(KEYS.USERS, seedUsers);
  }

  // Products
  if (!localStorage.getItem(KEYS.PRODUCTS)) {
    const now = new Date().toISOString();
    const seedProducts: Product[] = [
      {
        id: 'p1', title: 'AquaFlow Bottling', description: 'Premium bottled water distribution business. High demand in urban centers. Reliable returns with low volatility.',
        price: 25000, earn_rate: 2.2, earn_period: 'daily', image_url: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=800',
        status: 'approved', created_at: now, total_invested: 410000, investors_count: 17,
      },
      {
        id: 'p2', title: 'GreenField Palm Oil', description: 'Sustainable palm oil plantation with processing. Strong export contracts. Monthly audited performance.',
        price: 48000, earn_rate: 1.8, earn_period: 'daily', image_url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800',
        status: 'approved', created_at: now, total_invested: 792000, investors_count: 21,
      },
      {
        id: 'p3', title: 'Swift Logistics Hub', description: 'Last-mile delivery fleet for e-commerce. 3 major cities covered. High volume contracts.',
        price: 72000, earn_rate: 14, earn_period: 'weekly', image_url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800',
        status: 'approved', created_at: now, total_invested: 288000, investors_count: 8,
      },
      {
        id: 'p4', title: 'Urban Solar Grid', description: 'Commercial rooftop solar installations. Power purchase agreements with businesses. Long-term stable cash flow.',
        price: 95000, earn_rate: 1.65, earn_period: 'daily', image_url: 'https://images.unsplash.com/photo-1509391366360-2e959784a276?w=800',
        status: 'approved', created_at: now, total_invested: 1045000, investors_count: 13,
      },
      {
        id: 'p5', title: 'Finch Coffee Export', description: 'Specialty coffee sourcing and export. Direct trade with European buyers. Seasonal premium margins.',
        price: 38500, earn_rate: 2.9, earn_period: 'daily', image_url: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800',
        status: 'approved', created_at: now, total_invested: 577500, investors_count: 19,
      },
    ];
    save(KEYS.PRODUCTS, seedProducts);
  }

  // Discount / Claim Codes
  if (!localStorage.getItem(KEYS.DISCOUNT_CODES)) {
    const codes: DiscountCode[] = [
      { id: 'dc1', code: 'WELCOME20', discount_percent: 20, amount: 0, is_claim_code: false, is_active: true, max_uses: 100, used_count: 23, created_at: new Date().toISOString() },
      { id: 'dc2', code: 'CASH500', discount_percent: 0, amount: 500, is_claim_code: true, is_active: true, max_uses: 50, used_count: 11, created_at: new Date().toISOString() },
      { id: 'dc3', code: 'KASH1000', discount_percent: 0, amount: 1000, is_claim_code: true, is_active: true, max_uses: 30, used_count: 4, created_at: new Date().toISOString() },
    ];
    save(KEYS.DISCOUNT_CODES, codes);
  }

  // News / Updates
  if (!localStorage.getItem(KEYS.NEWS)) {
    const news: NewsUpdate[] = [
      { id: 'n1', title: 'How to Withdraw Earnings', content: 'Step-by-step guide: Go to Withdrawals, select amount, enter your MoMo number and confirm. Funds reach you within minutes after approval.', type: 'text', created_at: new Date().toISOString() },
      { id: 'n2', title: 'New Product: Urban Solar Grid', content: 'Now live. Earn 1.65% daily. Long term commercial solar contracts secured.', type: 'text', created_at: new Date(Date.now() - 86400000*2).toISOString() },
    ];
    save(KEYS.NEWS, news);
  }

  // Proofs
  if (!localStorage.getItem(KEYS.PROOFS)) {
    const proofs: Proof[] = [
      { id: 'pr1', title: 'December 2024 Payouts', description: 'Over 19.4M XAF paid out to investors this month. Audited and verified.', image_url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800', created_at: new Date().toISOString() },
    ];
    save(KEYS.PROOFS, proofs);
  }
}

seedIfEmpty();

// User helpers
export function getCurrentUser(): User | null {
  return load<User | null>(KEYS.CURRENT_USER, null);
}
export function setCurrentUser(user: User | null) {
  if (user) save(KEYS.CURRENT_USER, user);
  else localStorage.removeItem(KEYS.CURRENT_USER);
}

export function getAllUsers(): User[] { return load<User[]>(KEYS.USERS, []); }
export function saveUsers(users: User[]) { save(KEYS.USERS, users); }

export function updateUserInStorage(updated: User) {
  const users = getAllUsers().map(u => u.id === updated.id ? updated : u);
  saveUsers(users);
  const curr = getCurrentUser();
  if (curr && curr.id === updated.id) setCurrentUser(updated);
}

export function generateReferralCode(name: string): string {
  const prefix = name.slice(0, 3).toUpperCase().replace(/\s/g, '');
  return prefix + Math.random().toString(36).slice(2, 7).toUpperCase();
}

// Products
export function getProducts(): Product[] { return load<Product[]>(KEYS.PRODUCTS, []); }
export function saveProducts(products: Product[]) { save(KEYS.PRODUCTS, products); }

// Investments
export function getInvestments(): Investment[] { return load<Investment[]>(KEYS.INVESTMENTS, []); }
export function saveInvestments(inv: Investment[]) { save(KEYS.INVESTMENTS, inv); }

// Transactions
export function getTransactions(): WalletTransaction[] { return load<WalletTransaction[]>(KEYS.TRANSACTIONS, []); }
export function saveTransactions(txs: WalletTransaction[]) { save(KEYS.TRANSACTIONS, txs); }

// Deposits
export function getDeposits(): WalletDeposit[] { return load<WalletDeposit[]>(KEYS.DEPOSITS, []); }
export function saveDeposits(d: WalletDeposit[]) { save(KEYS.DEPOSITS, d); }

// Withdrawals
export function getWithdrawals(): Withdrawal[] { return load<Withdrawal[]>(KEYS.WITHDRAWALS, []); }
export function saveWithdrawals(w: Withdrawal[]) { save(KEYS.WITHDRAWALS, w); }

// Notifications
export function getNotifications(): Notification[] { return load<Notification[]>(KEYS.NOTIFICATIONS, []); }
export function saveNotifications(n: Notification[]) { save(KEYS.NOTIFICATIONS, n); }

// Tickets
export function getTickets(): Ticket[] { return load<Ticket[]>(KEYS.TICKETS, []); }
export function saveTickets(t: Ticket[]) { save(KEYS.TICKETS, t); }

// Codes
export function getDiscountCodes(): DiscountCode[] { return load<DiscountCode[]>(KEYS.DISCOUNT_CODES, []); }
export function saveDiscountCodes(c: DiscountCode[]) { save(KEYS.DISCOUNT_CODES, c); }

// Affiliates
export function getAffiliates(): AffiliateLink[] { return load<AffiliateLink[]>(KEYS.AFFILIATES, []); }
export function saveAffiliates(a: AffiliateLink[]) { save(KEYS.AFFILIATES, a); }

// News
export function getNews(): NewsUpdate[] { return load<NewsUpdate[]>(KEYS.NEWS, []); }
export function saveNews(n: NewsUpdate[]) { save(KEYS.NEWS, n); }

// Proofs
export function getProofs(): Proof[] { return load<Proof[]>(KEYS.PROOFS, []); }
export function saveProofs(p: Proof[]) { save(KEYS.PROOFS, p); }

// Core Business Logic
export function getCurrencyForCountry(code: string): string {
  const map: Record<string, string> = { BJ:"XOF",BF:"XOF",CM:"XAF",CF:"XAF",CG:"XAF",CI:"XOF",GA:"XAF",GQ:"XAF",GW:"XOF",ML:"XOF",NE:"XOF",SN:"XOF",TD:"XAF",TG:"XOF" };
  return map[code] || 'XAF';
}

export function calculateEarnings(investment: Investment, daysPassed: number): number {
  const rate = investment.earn_rate / 100;
  if (investment.earn_period === 'daily') {
    return Math.floor(investment.amount * rate * daysPassed);
  } else {
    const weeks = Math.floor(daysPassed / 7);
    return Math.floor(investment.amount * (investment.earn_rate / 100) * 7 * weeks);
  }
}

export function addTransaction(userId: string, tx: Omit<WalletTransaction, 'id' | 'created_at' | 'user_id'>) {
  const transactions = getTransactions();
  const newTx: WalletTransaction = {
    ...tx,
    id: 'tx_' + Date.now() + Math.random().toString(36).slice(2, 8),
    user_id: userId,
    created_at: new Date().toISOString(),
  };
  transactions.unshift(newTx);
  saveTransactions(transactions);
  return newTx;
}

export function creditUser(userId: string, amount: number, description: string, type: WalletTransaction['type'] = 'credit') {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return null;
  
  const user = { ...users[idx] };
  const newBal = Math.max(0, user.balance + amount);
  user.balance = newBal;
  if (type === 'earnings' || type === 'referral') user.total_earned += amount;
  
  users[idx] = user;
  saveUsers(users);
  
  addTransaction(userId, { type, amount, balance_after: newBal, description });
  
  const curr = getCurrentUser();
  if (curr && curr.id === userId) setCurrentUser(user);
  return user;
}

export function deductUser(userId: string, amount: number, description: string) {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return null;
  const user = { ...users[idx] };
  const newBal = Math.max(0, user.balance - amount);
  user.balance = newBal;
  users[idx] = user;
  saveUsers(users);
  addTransaction(userId, { type: 'deduct', amount: -amount, balance_after: newBal, description });
  const curr = getCurrentUser();
  if (curr && curr.id === userId) setCurrentUser(user);
  return user;
}

// Signup
export function signupUser(params: { name: string; email: string; phone: string; country_code: string; password: string; referrerCode?: string }): { user: User; isNew: boolean } {
  const users = getAllUsers();
  const existing = users.find(u => u.email.toLowerCase() === params.email.toLowerCase());
  if (existing) {
    return { user: existing, isNew: false };
  }

  const currency = getCurrencyForCountry(params.country_code);
  const referralCode = generateReferralCode(params.name);

  const newUser: User = {
    id: 'usr_' + Date.now() + Math.random().toString(36).slice(2, 9),
    email: params.email,
    name: params.name,
    phone: params.phone,
    country_code: params.country_code,
    currency,
    balance: 1000, // Welcome bonus 1000 XAF
    referral_code: referralCode,
    referred_by: undefined,
    total_earned: 0,
    joined_at: new Date().toISOString(),
    status: 'active',
    warning_count: 0,
    first_deposit_made: false,
    is_admin: params.email.toLowerCase() === 'kashinveste@gmail.com',
  };

  // Referral handling: find referrer
  let referrer: User | undefined;
  if (params.referrerCode) {
    referrer = users.find(u => u.referral_code.toUpperCase() === (params.referrerCode || '').toUpperCase());
    if (referrer) {
      newUser.referred_by = referrer.id;
    }
  }

  users.push(newUser);
  saveUsers(users);

  // Give referrer a small pending bonus (triggered on first deposit)
  if (referrer) {
    // Store in affiliate record
    const affs = getAffiliates();
    affs.push({
      id: 'aff_' + Date.now(), referrer_id: referrer.id, referrer_name: referrer.name,
      referred_id: newUser.id, referred_name: newUser.name,
      clicks: 1, earnings: 0, created_at: new Date().toISOString(),
    });
    saveAffiliates(affs);
  }

  // Welcome notification
  const notifs = getNotifications();
  notifs.unshift({
    id: 'n_' + Date.now(), user_id: newUser.id, target: 'user', type: 'system',
    title: 'Welcome to Kash Invest', body: 'You have received 1,000 ' + currency + ' as a welcome bonus. Start investing today.',
    created_at: new Date().toISOString(), read: false,
  });
  saveNotifications(notifs);

  setCurrentUser(newUser);
  return { user: newUser, isNew: true };
}

export function loginUser(email: string, _password: string): User | null {
  const users = getAllUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (!user) return null;
  
  // In production use proper auth — here we accept any pw for demo
  setCurrentUser(user);
  return user;
}

export function logoutUser() {
  setCurrentUser(null);
}

// Products + Invest
export function investInProduct(userId: string, product: Product, amount: number): { success: boolean; message: string; investment?: Investment } {
  const users = getAllUsers();
  const uIdx = users.findIndex(u => u.id === userId);
  if (uIdx < 0) return { success: false, message: 'User not found' };
  
  const user = users[uIdx];
  if (user.status === 'suspended') return { success: false, message: 'Account suspended' };
  if (user.balance < amount) return { success: false, message: 'Insufficient balance' };

  // Deduct balance
  user.balance -= amount;
  users[uIdx] = user;
  saveUsers(users);

  const investment: Investment = {
    id: 'inv_' + Date.now(),
    user_id: userId,
    product_id: product.id,
    product_title: product.title,
    amount,
    earn_rate: product.earn_rate,
    earn_period: product.earn_period,
    started_at: new Date().toISOString(),
    last_payout: new Date().toISOString(),
    total_earned: 0,
    status: 'active',
  };

  const investments = getInvestments();
  investments.push(investment);
  saveInvestments(investments);

  // Update product stats
  const products = getProducts();
  const pIdx = products.findIndex(p => p.id === product.id);
  if (pIdx >= 0) {
    products[pIdx].total_invested += amount;
    products[pIdx].investors_count += 1;
    saveProducts(products);
  }

  addTransaction(userId, {
    type: 'investment', amount: -amount, balance_after: user.balance,
    description: `Invested in ${product.title}`,
  });

  // Create notification
  addNotification(userId, 'Investment Confirmed', `You invested ${amount.toLocaleString()} ${user.currency} in ${product.title}.`, 'investment');

  setCurrentUser(user);
  return { success: true, message: 'Investment successful', investment };
}

// Claim earnings
export function claimEarnings(userId: string, investmentId: string): { success: boolean; amount?: number; message: string } {
  const investments = getInvestments();
  const idx = investments.findIndex(i => i.id === investmentId && i.user_id === userId);
  if (idx === -1) return { success: false, message: 'Investment not found' };

  const inv = { ...investments[idx] };
  if (inv.status !== 'active') return { success: false, message: 'Investment not active' };

  const start = new Date(inv.started_at);
  const now = new Date();
  const days = Math.max(1, Math.floor((now.getTime() - start.getTime()) / (1000 * 3600 * 24)));

  const earned = calculateEarnings(inv, days) - inv.total_earned;
  if (earned <= 0) return { success: false, message: 'No earnings available yet' };

  inv.total_earned += earned;
  inv.last_payout = now.toISOString();
  investments[idx] = inv;
  saveInvestments(investments);

  // Credit
  const updated = creditUser(userId, earned, `Earnings from ${inv.product_title}`, 'earnings');
  if (!updated) return { success: false, message: 'Credit failed' };

  addNotification(userId, 'Earnings Credited', `${earned.toLocaleString()} ${updated.currency} credited from ${inv.product_title}`, 'earnings');

  return { success: true, amount: earned, message: 'Earnings claimed' };
}

// Ashtech Deposit flow
export function createDeposit(userId: string, amount: number, phone: string, operator: string, country_code: string): WalletDeposit {
  const currency = getCurrencyForCountry(country_code);
  const ref = `dep_${userId}_${Date.now()}`;

  const deposit: WalletDeposit = {
    id: 'dep_' + Date.now(), user_id: userId, reference: ref, amount, currency,
    status: 'pending', phone, operator, country_code, created_at: new Date().toISOString(),
  };

  const deposits = getDeposits();
  deposits.unshift(deposit);
  saveDeposits(deposits);

  return deposit;
}

export function completeDeposit(reference: string, paidAmount: number): boolean {
  const deposits = getDeposits();
  const idx = deposits.findIndex(d => d.reference === reference);
  if (idx === -1) return false;

  const dep = deposits[idx];
  if (dep.status === 'completed') return true;

  const paidEnough = paidAmount >= dep.amount;
  if (!paidEnough) {
    dep.status = 'amount_mismatch';
    deposits[idx] = dep;
    saveDeposits(deposits);
    return false;
  }

  dep.status = 'completed';
  deposits[idx] = dep;
  saveDeposits(deposits);

  // Credit user
  const user = creditUser(dep.user_id, dep.amount, 'Mobile Money deposit via Ashtech', 'deposit');
  if (!user) return false;

  // Handle first deposit referral bonus
  const users = getAllUsers();
  const userIdx = users.findIndex(u => u.id === dep.user_id);
  if (userIdx >= 0 && !users[userIdx].first_deposit_made) {
    users[userIdx].first_deposit_made = true;
    
    // Check for referrer
    if (users[userIdx].referred_by) {
      const refUser = users.find(u => u.id === users[userIdx].referred_by);
      if (refUser) {
        const bonus = 500;
        const refIdx = users.findIndex(u => u.id === refUser.id);
        users[refIdx].balance += bonus;
        users[refIdx].total_earned += bonus;
        
        addTransaction(refUser.id, { type: 'referral', amount: bonus, balance_after: users[refIdx].balance, description: 'Referral bonus — first deposit' });
        
        addNotification(refUser.id, 'Referral Bonus', `You earned ${bonus} ${refUser.currency} because your referral made their first deposit.`, 'referral');
      }
    }
    saveUsers(users);
  }

  addNotification(dep.user_id, 'Deposit Successful', `${dep.amount} ${dep.currency} added to your balance.`, 'deposit');

  return true;
}

// Ashtech Checkout simulation
export function createOrderCheckout(
  userId: string, productId: string, phone: string, operator: string, countryCode: string, 
  discountCode?: string, _referrerId?: string
) {
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (!product || product.status !== 'approved') return null;

  let finalPrice = product.price;
  let discountAmt = 0;
  let appliedCode: string | null = null;

  const codes = getDiscountCodes();
  if (discountCode) {
    const dc = codes.find(c => c.code === discountCode.toUpperCase() && c.is_active && !c.is_claim_code);
    if (dc && dc.used_count < dc.max_uses && (!dc.valid_until || new Date(dc.valid_until) >= new Date())) {
      discountAmt = Math.round(finalPrice * dc.discount_percent / 100);
      finalPrice -= discountAmt;
      appliedCode = dc.code;
      // increment uses
      dc.used_count += 1;
      saveDiscountCodes(codes);
    }
  }

  const reference = "DS-" + Math.random().toString(36).substr(2, 8).toUpperCase();
  const currency = getCurrencyForCountry(countryCode);
  const sellerCredit = Math.round(finalPrice * 0.85);

  // Store a pending checkout in local deposits temporarily
  const pending = {
    id: 'ord_' + Date.now(), reference, product_id: productId, product_title: product.title,
    final_price: finalPrice, discount_code: appliedCode, discount_amount: discountAmt,
    buyer_id: userId, phone, operator, country_code: countryCode, currency,
    seller_credit: sellerCredit, status: 'awaiting_payment', created_at: new Date().toISOString(),
  };

  // We reuse deposits for simplicity
  const deposits = getDeposits();
  (deposits as any).push(pending);
  saveDeposits(deposits);

  return { reference, finalPrice, currency, pending };
}

export function completeInvestmentPurchase(reference: string): boolean {
  const deposits = getDeposits() as any[];
  const idx = deposits.findIndex(d => d.reference === reference);
  if (idx === -1) return false;

  const order = deposits[idx];
  if (order.status === 'confirmed') return true;

  order.status = 'confirmed';
  deposits[idx] = order;
  saveDeposits(deposits);

  // Now create investment
  const products = getProducts();
  const product = products.find(p => p.id === order.product_id);
  if (!product) return false;

  const investments = getInvestments();
  const investment: Investment = {
    id: 'inv_' + Date.now(), user_id: order.buyer_id,
    product_id: product.id, product_title: product.title,
    amount: order.final_price, earn_rate: product.earn_rate,
    earn_period: product.earn_period, started_at: new Date().toISOString(),
    last_payout: new Date().toISOString(), total_earned: 0, status: 'active',
  };
  investments.push(investment);
  saveInvestments(investments);

  // Deduct balance
  const users = getAllUsers();
  const uIdx = users.findIndex(u => u.id === order.buyer_id);
  if (uIdx >= 0) {
    users[uIdx].balance -= order.final_price;
    saveUsers(users);
    addTransaction(order.buyer_id, { type: 'investment', amount: -order.final_price, balance_after: users[uIdx].balance, description: `Purchased ${product.title}` });
    setCurrentUser(users[uIdx]);
  }

  // Credit affiliate if applicable
  if (order.affiliate_ref) {
    const pct = 10;
    const comm = Math.round(order.final_price * pct / 100);
    const affUser = users.find(u => u.id === order.affiliate_ref);
    if (affUser) {
      const affIdx = users.findIndex(u => u.id === affUser.id);
      users[affIdx].balance += comm;
      users[affIdx].total_earned += comm;
      saveUsers(users);
      addTransaction(affUser.id, { type: 'affiliate', amount: comm, balance_after: users[affIdx].balance, description: `Affiliate commission: ${product.title}` });
    }
  }

  addNotification(order.buyer_id, 'Investment Purchased', `You successfully purchased ${product.title} for ${order.final_price}.`, 'investment');
  return true;
}

// Withdrawals
export function requestWithdrawal(userId: string, amount: number, phone: string, operator: string): { success: boolean; message: string } {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx < 0) return { success: false, message: 'User not found' };
  const user = users[idx];
  if (user.balance < amount) return { success: false, message: 'Insufficient balance' };
  if (amount < 1000) return { success: false, message: 'Minimum withdrawal 1000' };

  user.balance -= amount;
  users[idx] = user;
  saveUsers(users);

  const wd: Withdrawal = {
    id: 'wd_' + Date.now(), user_id: userId, user_name: user.name,
    amount, currency: user.currency, phone, operator, status: 'pending',
    created_at: new Date().toISOString(),
  };
  const wds = getWithdrawals();
  wds.unshift(wd);
  saveWithdrawals(wds);

  addTransaction(userId, { type: 'withdrawal', amount: -amount, balance_after: user.balance, description: `Withdrawal request - ${phone}` });

  setCurrentUser(user);
  return { success: true, message: 'Withdrawal request submitted' };
}

// Notifications
export function addNotification(userId: string, title: string, body: string, type = 'system') {
  const notifs = getNotifications();
  notifs.unshift({
    id: 'not_' + Date.now(), user_id: userId, target: 'user', type,
    title, body, created_at: new Date().toISOString(), read: false,
  });
  saveNotifications(notifs);
}

export function sendBulkNotifications(target: 'all' | 'active' | 'new' | 'specific', userIds: string[], title: string, body: string) {
  const notifs = getNotifications();
  const users = getAllUsers();
  let targets: string[] = [];

  if (target === 'all') targets = users.map(u => u.id);
  else if (target === 'active') targets = users.filter(u => u.status === 'active').map(u => u.id);
  else if (target === 'new') {
    const cutoff = Date.now() - (1000 * 3600 * 24 * 7);
    targets = users.filter(u => new Date(u.joined_at).getTime() > cutoff).map(u => u.id);
  } else if (target === 'specific') targets = userIds;

  targets.forEach(uid => {
    notifs.unshift({ id: 'bn_' + Date.now() + uid, user_id: uid, target: 'user', type: 'admin', title, body, created_at: new Date().toISOString(), read: false });
  });
  saveNotifications(notifs);
}

// Admin functions
export function adminUpdateUser(userId: string, updates: Partial<User>) {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx < 0) return;
  users[idx] = { ...users[idx], ...updates };
  saveUsers(users);
}

export function adminCreditUser(userId: string, amount: number) {
  creditUser(userId, amount, 'Admin credit', 'credit');
}

export function adminDeductUser(userId: string, amount: number) {
  deductUser(userId, amount, 'Admin deduction');
}

export function adminSuspendUser(userId: string, suspend: boolean) {
  adminUpdateUser(userId, { status: suspend ? 'suspended' : 'active' });
}

export function adminWarnUser(userId: string) {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx < 0) return;
  users[idx].warning_count = (users[idx].warning_count || 0) + 1;
  if (users[idx].warning_count >= 3) users[idx].status = 'suspended';
  saveUsers(users);
}

// Product Management
export function adminCreateProduct(prod: Omit<Product, 'id' | 'created_at' | 'total_invested' | 'investors_count'>) {
  const products = getProducts();
  const newProd: Product = {
    ...prod,
    id: 'prod_' + Date.now(),
    created_at: new Date().toISOString(),
    total_invested: 0,
    investors_count: 0,
  };
  products.unshift(newProd);
  saveProducts(products);
  return newProd;
}

export function adminDeleteProduct(id: string) {
  const products = getProducts().filter(p => p.id !== id);
  saveProducts(products);
}

// Withdrawals management
export function adminProcessWithdrawal(id: string, approve: boolean) {
  const wds = getWithdrawals();
  const idx = wds.findIndex(w => w.id === id);
  if (idx < 0) return;
  const wd = wds[idx];
  wd.status = approve ? 'approved' : 'declined';
  wd.processed_at = new Date().toISOString();
  wds[idx] = wd;
  saveWithdrawals(wds);

  if (!approve) {
    // Refund
    creditUser(wd.user_id, wd.amount, 'Refund: Withdrawal declined', 'credit');
  } else {
    addNotification(wd.user_id, 'Withdrawal Approved', `Your withdrawal of ${wd.amount} ${wd.currency} has been processed.`, 'withdrawal');
  }
}

// Discount / Claim codes
export function adminCreateCode(codeData: Partial<DiscountCode> & { code: string }) {
  const codes = getDiscountCodes();
  const newC: DiscountCode = {
    id: 'code_' + Date.now(),
    code: codeData.code.toUpperCase(),
    discount_percent: codeData.discount_percent || 0,
    amount: codeData.amount,
    is_claim_code: codeData.is_claim_code || false,
    is_active: true,
    max_uses: codeData.max_uses || 100,
    used_count: 0,
    valid_until: codeData.valid_until,
    created_at: new Date().toISOString(),
  };
  codes.unshift(newC);
  saveDiscountCodes(codes);
  return newC;
}

export function claimCode(userId: string, codeStr: string): { success: boolean; amount?: number; message: string } {
  const codes = getDiscountCodes();
  const idx = codes.findIndex(c => c.code.toUpperCase() === codeStr.toUpperCase() && c.is_active && c.is_claim_code);
  if (idx === -1) return { success: false, message: 'Invalid or expired code' };
  const code = codes[idx];
  if (code.used_count >= code.max_uses) return { success: false, message: 'Code limit reached' };

  code.used_count += 1;
  saveDiscountCodes(codes);

  const user = creditUser(userId, code.amount || 500, `Claim code: ${code.code}`, 'claim_code');
  if (user) {
    addNotification(userId, 'Cash Claimed', `${code.amount || 500} ${user.currency} added from code.`, 'claim_code');
  }
  return { success: true, amount: code.amount, message: 'Code redeemed successfully' };
}

// Tickets
export function createTicket(userId: string, subject: string, message: string, userName: string, userEmail: string): Ticket {
  const ticket: Ticket = {
    id: 'tkt_' + Date.now(),
    user_id: userId, user_name: userName, user_email: userEmail,
    subject, status: 'open', created_at: new Date().toISOString(),
    messages: [{
      id: 'tm_' + Date.now(), ticket_id: 'tkt_' + Date.now(), sender: 'user',
      sender_name: userName, message, created_at: new Date().toISOString(),
    }],
  };
  const tickets = getTickets();
  tickets.unshift(ticket);
  saveTickets(tickets);
  return ticket;
}

export function replyToTicket(ticketId: string, sender: 'user' | 'admin', senderName: string, message: string) {
  const tickets = getTickets();
  const idx = tickets.findIndex(t => t.id === ticketId);
  if (idx < 0) return;
  const t = tickets[idx];
  t.messages.push({
    id: 'tm' + Date.now(), ticket_id: ticketId, sender, sender_name: senderName, message, created_at: new Date().toISOString(),
  });
  if (sender === 'admin') t.status = 'open';
  tickets[idx] = t;
  saveTickets(tickets);
}

export function closeTicket(ticketId: string) {
  const tickets = getTickets();
  const idx = tickets.findIndex(t => t.id === ticketId);
  if (idx >= 0) {
    tickets[idx].status = 'closed';
    saveTickets(tickets);
  }
}

// News / Proofs
export function adminAddNews(title: string, content: string, type: 'text'|'image'|'video', media_url?: string) {
  const news = getNews();
  news.unshift({ id: 'news_' + Date.now(), title, content, type, media_url, created_at: new Date().toISOString() });
  saveNews(news);
}

export function adminAddProof(title: string, description: string, image_url: string) {
  const proofs = getProofs();
  proofs.unshift({ id: 'prf_' + Date.now(), title, description, image_url, created_at: new Date().toISOString() });
  saveProofs(proofs);
}

// Simulate Ashtech processing in the app
export function simulateAshtechPayment(reference: string, amount: number, isDeposit: boolean) {
  if (isDeposit) {
    completeDeposit(reference, amount);
  } else {
    completeInvestmentPurchase(reference);
  }
}
