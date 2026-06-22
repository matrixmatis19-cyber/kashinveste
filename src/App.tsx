import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { SVGIcon } from './components/SVGIcon';
import { PWAInstall } from './components/PWAInstall';
import { 
  User, Product, Investment, WalletTransaction, Withdrawal, 
  Notification, Ticket, DiscountCode, AffiliateLink, NewsUpdate, Proof 
} from './types';
import { 
  getCurrentUser, getAllUsers,
  getProducts, getInvestments,
  getTransactions, getDeposits, getWithdrawals,
  getNotifications, saveNotifications, getTickets,
  getDiscountCodes, getAffiliates,
  getNews, getProofs,
  signupUser, loginUser, logoutUser, investInProduct, claimEarnings,
  createDeposit, completeDeposit, createOrderCheckout,
  requestWithdrawal, adminCreditUser, adminDeductUser,
  adminSuspendUser, adminWarnUser, adminCreateProduct, adminDeleteProduct,
  adminProcessWithdrawal, adminCreateCode, claimCode, createTicket,
  replyToTicket, closeTicket, adminAddNews, adminAddProof,
  simulateAshtechPayment, sendBulkNotifications,
  getCurrencyForCountry
} from './lib/storage';
import { initiateAshtechCollect, checkAshtechStatus } from './lib/ashtech';
import { SUPPORTED_COUNTRIES, OPERATORS } from './types';

// Main App Component
export default function KashInvest() {
  const [currentUser, setCurrentUserState] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'investments' | 'transactions' | 'deposit' | 'withdraw' | 'tickets' | 'notifications' | 'account' | 'help'>('dashboard');
  
  // UI State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [adminSection, setAdminSection] = useState<'users' | 'products' | 'withdrawals' | 'transactions' | 'notifications' | 'codes' | 'news' | 'proofs' | 'affiliates' | 'tickets'>('users');
  
  // Auth forms
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', country: 'CM', password: '', refCode: '' });
  
  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]); // used by admin only
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [codes, setCodes] = useState<DiscountCode[]>([]);
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>([]);
  const [news, setNews] = useState<NewsUpdate[]>([]);
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  // Deposit / Invest flows
  const [depositForm, setDepositForm] = useState({ amount: 5000, phone: '', operator: 'MTN', country: 'CM', otp: '' });
  const [depositStep, setDepositStep] = useState<'form' | 'processing' | 'otp'>('form');
  const [currentRef, setCurrentRef] = useState('');
  const [currentTxId, setCurrentTxId] = useState('');
  const [isDeposit, setIsDeposit] = useState(true);

  // Investment checkout
  const [investForm, setInvestForm] = useState({ phone: '', operator: 'MTN', country: 'CM', discount: '', otp: '' });
  const [investStep, setInvestStep] = useState<'select' | 'pay'>('select');

  // Withdrawal
  const [withdrawForm, setWithdrawForm] = useState({ amount: 2000, phone: '', operator: 'MTN' });

  // Claim code
  const [claimCodeStr, setClaimCodeStr] = useState('');

  // Ticket
  const [newTicket, setNewTicket] = useState({ subject: '', message: '' });
  const [ticketReply, setTicketReply] = useState('');

  // Admin
  const [adminUsersFilter, setAdminUsersFilter] = useState('');
  const [adminNewProduct, setAdminNewProduct] = useState({ title: '', description: '', price: 25000, earn_rate: 2.1, earn_period: 'daily' as 'daily'|'weekly', image_url: '' });
  const [adminNewCode, setAdminNewCode] = useState({ code: '', amount: 500, max_uses: 50, is_claim: true });
  const [adminNotif, setAdminNotif] = useState({ title: '', body: '', target: 'all' as any, selected: [] as string[] });
  const [adminNewsForm, setAdminNewsForm] = useState({ title: '', content: '', type: 'text' as any, media: '' });
  const [adminProofForm, setAdminProofForm] = useState({ title: '', description: '', image: '' });
  const [adminReply, setAdminReply] = useState('');

  // User tabs
  const userTabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
    { id: 'products', label: 'Products', icon: 'products' },
    { id: 'investments', label: 'Investments', icon: 'invest' },
    { id: 'transactions', label: 'Transactions', icon: 'transactions' },
    { id: 'deposit', label: 'Deposit', icon: 'deposit' },
    { id: 'withdraw', label: 'Withdraw', icon: 'withdraw' },
    { id: 'tickets', label: 'Support', icon: 'tickets' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
    { id: 'account', label: 'Account', icon: 'account' },
    { id: 'help', label: 'Help', icon: 'help' },
  ] as const;

  // Load everything
  const refreshAll = () => {
    const user = getCurrentUser();
    setCurrentUserState(user);
    setIsAdmin(!!user?.is_admin);
    
    setProducts(getProducts());
    setInvestments(getInvestments());
    setTransactions(getTransactions());
    setDeposits(getDeposits());
    setWithdrawals(getWithdrawals());
    setNotifications(getNotifications());
    setTickets(getTickets());
    setCodes(getDiscountCodes());
    setAffiliates(getAffiliates());
    setNews(getNews());
    setProofs(getProofs());
    setAllUsers(getAllUsers());
  };

  useEffect(() => {
    refreshAll();
    
    // PWA + Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    
    // Auto refresh earnings / simulate payouts every 25s
    const interval = setInterval(() => {
      if (getCurrentUser()) refreshAll();
    }, 25000);

    return () => clearInterval(interval);
  }, []);

  const updateCurrentUser = (u: User | null) => {
    setCurrentUserState(u);
    setIsAdmin(!!u?.is_admin);
  };

  // AUTH
  const handleSignup = () => {
    if (!authForm.name || !authForm.email || !authForm.phone) {
      toast.error('Please fill all required fields');
      return;
    }
    try {
      const { user } = signupUser({
        name: authForm.name, email: authForm.email, phone: authForm.phone,
        country_code: authForm.country, password: authForm.password, referrerCode: authForm.refCode || undefined,
      });
      updateCurrentUser(user);
      refreshAll();
      toast.success('Welcome to Kash Invest. 1,000 ' + user.currency + ' credited.');
      setAuthForm({ name: '', email: '', phone: '', country: 'CM', password: '', refCode: '' });
    } catch (e) { toast.error('Signup failed'); }
  };

  const handleLogin = () => {
    if (!authForm.email) { toast.error('Enter your email'); return; }
    const user = loginUser(authForm.email, authForm.password);
    if (user) {
      updateCurrentUser(user);
      refreshAll();
      toast.success('Welcome back');
    } else {
      toast.error('User not found. Please sign up.');
    }
  };

  const handleLogout = () => {
    logoutUser();
    updateCurrentUser(null);
    setActiveTab('dashboard');
    setIsAdmin(false);
    setDrawerOpen(false);
    toast.info('Signed out');
  };

  // PRODUCT + INVEST
  const openProduct = (p: Product) => {
    setSelectedProduct(p);
    setInvestForm({ phone: currentUser?.phone || '', operator: 'MTN', country: currentUser?.country_code || 'CM', discount: '', otp: '' });
    setInvestStep('select');
    setDrawerOpen(true);
  };

  const executeInvestment = async (useBalance: boolean) => {
    if (!selectedProduct || !currentUser) return;

    const amount = selectedProduct.price;

    if (useBalance) {
      if (currentUser.balance < amount) {
        toast.error('Insufficient balance. Please deposit.');
        return;
      }
      const res = investInProduct(currentUser.id, selectedProduct, amount);
      if (res.success) {
        toast.success('Investment successful');
        refreshAll();
        setDrawerOpen(false);
        setSelectedProduct(null);
        setActiveTab('investments');
      }
    } else {
      // Ashtech Checkout
      const res = createOrderCheckout(
        currentUser.id, selectedProduct.id,
        investForm.phone, investForm.operator, investForm.country,
        investForm.discount || undefined
      );
      if (!res) { toast.error('Product unavailable'); return; }

      setCurrentRef(res.reference);
      setIsDeposit(false);
      setInvestStep('pay');
      setDepositForm({ ...depositForm, phone: investForm.phone, operator: investForm.operator, country: investForm.country });
      
      // Initiate Ashtech
      const collect = await initiateAshtechCollect({
        amount: res.finalPrice, currency: res.currency,
        phone: investForm.phone, operator: investForm.operator,
        country_code: investForm.country, reference: res.reference, otp: investForm.otp || undefined,
        type: 'investment'
      });
      
      if (collect.requires_otp) {
        setDepositStep('otp');
        setCurrentTxId(collect.transaction_id || '');
      } else if (collect.success) {
        setDepositStep('processing');
        setCurrentTxId(collect.transaction_id || '');
        setTimeout(() => {
          simulateAshtechPayment(res.reference, res.finalPrice, false);
          refreshAll();
          toast.success('Investment confirmed via Ashtech');
          setDrawerOpen(false);
          setSelectedProduct(null);
          setActiveTab('investments');
        }, 1850);
      }
    }
  };

  // DEPOSIT (Ashtech)
  const startDeposit = async () => {
    if (!currentUser) return;
    if (!depositForm.phone || depositForm.amount < 500) {
      toast.error('Enter valid amount and phone');
      return;
    }
    const currency = getCurrencyForCountry(depositForm.country);
    
    const deposit = createDeposit(currentUser.id, depositForm.amount, depositForm.phone, depositForm.operator, depositForm.country);
    setCurrentRef(deposit.reference);
    setIsDeposit(true);
    setDepositStep('processing');

    const collectRes = await initiateAshtechCollect({
      amount: depositForm.amount, currency, phone: depositForm.phone,
      operator: depositForm.operator, country_code: depositForm.country,
      reference: deposit.reference, otp: depositForm.otp || undefined, type: 'deposit'
    });

    if (collectRes.requires_otp) {
      setDepositStep('otp');
      setCurrentTxId(collectRes.transaction_id || '');
    } else if (collectRes.success) {
      setCurrentTxId(collectRes.transaction_id || '');
      setTimeout(() => {
        const paid = depositForm.amount;
        completeDeposit(deposit.reference, paid);
        refreshAll();
        toast.success('Deposit confirmed. Funds added.');
        setDepositStep('form');
        setActiveTab('transactions');
      }, 1700);
    }
  };

  const submitOTP = async () => {
    if (!currentRef || !currentUser) return;
    
    const res = await initiateAshtechCollect({
      amount: depositForm.amount, currency: getCurrencyForCountry(depositForm.country),
      phone: depositForm.phone, operator: depositForm.operator, country_code: depositForm.country,
      reference: currentRef, otp: depositForm.otp, type: isDeposit ? 'deposit' : 'investment'
    });

    if (res.success) {
      setDepositStep('processing');
      setTimeout(() => {
        if (isDeposit) {
          completeDeposit(currentRef, depositForm.amount);
          toast.success('Deposit successful');
        } else {
          simulateAshtechPayment(currentRef, depositForm.amount, false);
          toast.success('Investment purchase complete');
        }
        refreshAll();
        setDepositStep('form');
        setDrawerOpen(false);
        setSelectedProduct(null);
        if (!isDeposit) setActiveTab('investments');
      }, 900);
    }
  };

  const pollAshtech = async () => {
    if (!currentTxId) return;
    const status = await checkAshtechStatus(currentTxId);
    if (status.status === 'completed') {
      if (isDeposit) {
        completeDeposit(currentRef, depositForm.amount);
      } else {
        simulateAshtechPayment(currentRef, depositForm.amount, false);
      }
      refreshAll();
      toast.success('Payment confirmed');
      setDepositStep('form');
    } else if (status.status === 'failed') {
      toast.error('Payment failed');
      setDepositStep('form');
    } else {
      toast.info('Still processing...');
    }
  };

  // WITHDRAW
  const submitWithdraw = () => {
    if (!currentUser) return;
    if (withdrawForm.amount < 1000) return toast.error('Minimum withdrawal 1,000');
    const res = requestWithdrawal(currentUser.id, withdrawForm.amount, withdrawForm.phone, withdrawForm.operator);
    if (res.success) {
      toast.success('Withdrawal request submitted');
      refreshAll();
      setActiveTab('transactions');
    } else {
      toast.error(res.message);
    }
  };

  // CLAIM CODE
  const redeemClaimCode = () => {
    if (!currentUser || !claimCodeStr) return;
    const res = claimCode(currentUser.id, claimCodeStr);
    if (res.success) {
      toast.success(res.message);
      setClaimCodeStr('');
      refreshAll();
    } else toast.error(res.message);
  };

  // INVESTMENTS CLAIM
  const claimInvEarnings = (invId: string) => {
    if (!currentUser) return;
    const res = claimEarnings(currentUser.id, invId);
    if (res.success) {
      toast.success(`${res.amount?.toLocaleString()} credited`);
      refreshAll();
    } else toast.error(res.message);
  };

  // TICKETS
  const submitNewTicket = () => {
    if (!currentUser || !newTicket.subject || !newTicket.message) return;
    const t = createTicket(currentUser.id, newTicket.subject, newTicket.message, currentUser.name, currentUser.email);
    setTickets(getTickets());
    setNewTicket({ subject: '', message: '' });
    setSelectedTicket(t);
    toast.success('Ticket opened');
  };

  const sendTicketReply = () => {
    if (!selectedTicket || !ticketReply.trim() || !currentUser) return;
    replyToTicket(selectedTicket.id, isAdmin ? 'admin' : 'user', currentUser.name, ticketReply.trim());
    setTicketReply('');
    refreshAll();
    setSelectedTicket(getTickets().find(t => t.id === selectedTicket.id) || null);
  };

  // NOTIFICATIONS
  const markAllRead = () => {
    if (!currentUser) return;
    const nots = getNotifications().map(n => n.user_id === currentUser.id ? { ...n, read: true } : n);
    saveNotifications(nots);
    refreshAll();
  };

  // ADMIN ACTIONS
  const adminCreateProd = () => {
    if (!adminNewProduct.title || !adminNewProduct.image_url) return toast.error('Fill title and image URL');
    adminCreateProduct({
      title: adminNewProduct.title, description: adminNewProduct.description,
      price: adminNewProduct.price, earn_rate: adminNewProduct.earn_rate,
      earn_period: adminNewProduct.earn_period,
      image_url: adminNewProduct.image_url, status: 'approved'
    });
    setProducts(getProducts());
    setAdminNewProduct({ title: '', description: '', price: 25000, earn_rate: 2.1, earn_period: 'daily', image_url: '' });
    toast.success('Product created');
  };

  const adminDeleteProd = (id: string) => {
    adminDeleteProduct(id);
    setProducts(getProducts());
    toast.success('Product removed');
  };

  const adminActionUser = (uid: string, action: string, amount?: number) => {
    if (action === 'credit' && amount) adminCreditUser(uid, amount);
    if (action === 'deduct' && amount) adminDeductUser(uid, amount);
    if (action === 'suspend') adminSuspendUser(uid, true);
    if (action === 'unsuspend') adminSuspendUser(uid, false);
    if (action === 'warn') adminWarnUser(uid);
    refreshAll();
    toast.success('Action performed');
  };

  const adminProcessWd = (id: string, approve: boolean) => {
    adminProcessWithdrawal(id, approve);
    refreshAll();
    toast.success(approve ? 'Withdrawal approved' : 'Declined & refunded');
  };

  const sendAdminNotification = () => {
    if (!adminNotif.title || !adminNotif.body) return;
    let ids: string[] = [];
    if (adminNotif.target === 'specific') ids = adminNotif.selected;
    sendBulkNotifications(adminNotif.target, ids, adminNotif.title, adminNotif.body);
    refreshAll();
    toast.success('Notifications sent');
    setAdminNotif({ title: '', body: '', target: 'all', selected: [] });
  };

  const addAdminNews = () => {
    if (!adminNewsForm.title) return;
    adminAddNews(adminNewsForm.title, adminNewsForm.content, adminNewsForm.type, adminNewsForm.media || undefined);
    setNews(getNews());
    setAdminNewsForm({ title: '', content: '', type: 'text', media: '' });
    toast.success('Update published');
  };

  const addAdminProof = () => {
    if (!adminProofForm.title || !adminProofForm.image) return;
    adminAddProof(adminProofForm.title, adminProofForm.description, adminProofForm.image);
    setProofs(getProofs());
    setAdminProofForm({ title: '', description: '', image: '' });
    toast.success('Proof added');
  };

  const createAdminCode = () => {
    if (!adminNewCode.code) return;
    adminCreateCode({ 
      code: adminNewCode.code, 
      amount: adminNewCode.amount, 
      max_uses: adminNewCode.max_uses, 
      is_claim_code: adminNewCode.is_claim, 
      discount_percent: adminNewCode.is_claim ? 0 : 15 
    });
    setCodes(getDiscountCodes());
    toast.success('Code created');
  };

  const replyAdminTicket = () => {
    if (!selectedTicket || !adminReply.trim()) return;
    replyToTicket(selectedTicket.id, 'admin', 'Kash Support', adminReply);
    setAdminReply('');
    refreshAll();
    setSelectedTicket(getTickets().find(t => t.id === selectedTicket.id)!);
  };

  const filteredUsers = allUsers.filter(u =>
    !adminUsersFilter || u.name.toLowerCase().includes(adminUsersFilter.toLowerCase()) || u.email.toLowerCase().includes(adminUsersFilter.toLowerCase())
  );

  const userNotifications = currentUser ? notifications.filter(n => n.user_id === currentUser.id) : [];
  const userInvestments = currentUser ? investments.filter(i => i.user_id === currentUser.id) : [];
  const userTransactions = currentUser ? transactions.filter(t => t.user_id === currentUser.id) : [];
  // const userWithdrawals = currentUser ? withdrawals.filter(w => w.user_id === currentUser.id) : [];

  // const myAffiliates = currentUser ? affiliates.filter(a => a.referrer_id === currentUser.id) : [];
  // const totalAffEarnings = myAffiliates.reduce((s, a) => s + a.earnings, 0);

  // Referral link
  const referralLink = currentUser ? `${window.location.origin}?ref=${currentUser.referral_code}` : '';

  if (!currentUser) {
    // AUTH SCREEN
    return (
      <div className="min-h-screen bg-[#0B111F] text-[#F1F5F9] flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center gap-3 mb-9">
            <div className="w-10 h-10 rounded-xl bg-[#0EA47A] flex items-center justify-center">
              <SVGIcon name="wallet" className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="text-3xl font-semibold tracking-tighter">Kash Invest</div>
              <div className="text-[10px] text-[#94A3B8] -mt-1">PRIVATE CAPITAL</div>
            </div>
          </div>

          <div className="fintech-card p-8 rounded-3xl">
            <div className="flex gap-2 mb-8">
              <button onClick={() => setAuthMode('login')} className={`flex-1 py-2.5 rounded-2xl text-sm font-medium ${authMode === 'login' ? 'bg-[#0EA47A] text-white' : 'bg-[#1F2937] text-[#94A3B8]'}`}>Sign In</button>
              <button onClick={() => setAuthMode('signup')} className={`flex-1 py-2.5 rounded-2xl text-sm font-medium ${authMode === 'signup' ? 'bg-[#0EA47A] text-white' : 'bg-[#1F2937] text-[#94A3B8]'}`}>Create Account</button>
            </div>

            {authMode === 'signup' && (
              <div className="space-y-4 mb-6">
                <input className="input w-full px-4 py-3.5 rounded-2xl text-sm" placeholder="Full Name" value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} />
                <input className="input w-full px-4 py-3.5 rounded-2xl text-sm" placeholder="Email Address" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} />
                <input className="input w-full px-4 py-3.5 rounded-2xl text-sm" placeholder="Phone Number" value={authForm.phone} onChange={e => setAuthForm({ ...authForm, phone: e.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <select className="input w-full px-4 py-3.5 rounded-2xl text-sm" value={authForm.country} onChange={e => setAuthForm({ ...authForm, country: e.target.value })}>
                    {SUPPORTED_COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                  </select>
                  <input className="input w-full px-4 py-3.5 rounded-2xl text-sm" placeholder="Referral Code (optional)" value={authForm.refCode} onChange={e => setAuthForm({ ...authForm, refCode: e.target.value })} />
                </div>
              </div>
            )}

            {authMode === 'login' && (
              <div className="space-y-4 mb-6">
                <input className="input w-full px-4 py-3.5 rounded-2xl text-sm" placeholder="Email Address" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} />
                <input type="password" className="input w-full px-4 py-3.5 rounded-2xl text-sm" placeholder="Password" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} />
              </div>
            )}

            <button onClick={authMode === 'signup' ? handleSignup : handleLogin} className="btn-primary w-full py-4 rounded-2xl font-semibold tracking-wide text-sm">
              {authMode === 'signup' ? 'CREATE ACCOUNT + RECEIVE 1,000' : 'SIGN IN TO DASHBOARD'}
            </button>

            <div className="text-center mt-5 text-xs text-[#64748B]">
              {authMode === 'signup' ? 'Receive 1000 upon registration. 500 bonus when referred user deposits.' : 'Admin access: kashinveste@gmail.com'}
            </div>
          </div>
          <div className="text-center mt-8 text-[#475569] text-xs">Regulated • Private • Secure</div>
        </div>
      </div>
    );
  }

  // MAIN APP
  return (
    <div className="min-h-screen bg-[#0B111F] text-[#F1F5F9] flex flex-col">
      {/* Top Nav */}
      <div className="border-b border-[#1F2937] bg-[#0F172A] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-[#0EA47A] flex items-center justify-center">
                <SVGIcon name="wallet" className="w-5 h-5 text-[#0B111F]" />
              </div>
              <div>
                <div className="font-semibold tracking-[-1.2px] text-2xl">Kash Invest</div>
                <div className="text-[9px] text-[#475569] -mt-1.5">CAPITAL • RETURNS</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <div className="text-xs text-[#64748B]">BALANCE</div>
              <div className="balance-display text-xl font-semibold tabular-nums">{currentUser.balance.toLocaleString()} {currentUser.currency}</div>
            </div>
            <button onClick={() => setDrawerOpen(!drawerOpen)} className="btn-secondary px-4 py-2 rounded-2xl flex items-center gap-2 text-sm">
              <SVGIcon name="menu" className="w-4 h-4" /> Menu
            </button>
            <button onClick={handleLogout} className="text-xs px-5 py-2 rounded-2xl bg-[#1F2937] hover:bg-[#334155]">Sign Out</button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto w-full flex-1 px-5 pb-24 pt-6">
        {/* REFERRAL BANNER */}
        {currentUser.referral_code && (
          <div className="mb-5 p-4 bg-[#111827] border border-[#334155] rounded-2xl flex items-center justify-between text-sm">
            <div>
              Your referral code: <span className="font-mono text-[#0EA47A]">{currentUser.referral_code}</span> • Earn 500 on first deposit
            </div>
            <button onClick={() => { navigator.clipboard.writeText(referralLink); toast.success('Link copied'); }} className="btn-secondary px-4 py-1.5 rounded-xl text-xs flex items-center gap-1.5">
              <SVGIcon name="share" className="w-3.5 h-3.5" /> COPY LINK
            </button>
          </div>
        )}

        {/* USER NAV TABS */}
        {!isAdmin && (
          <div className="flex overflow-x-auto gap-2 pb-2 mb-6 border-b border-[#1F2937]">
            {userTabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`nav-tab flex-shrink-0 px-5 text-sm ${activeTab === tab.id ? 'active' : ''}`}>
                {tab.label}
              </button>
            ))}
          </div>
        )}

        {/* ADMIN NAV */}
        {isAdmin && (
          <div className="mb-6 flex flex-wrap gap-x-2 gap-y-1 text-sm border-b border-[#1F2937] pb-3">
            {['users','products','withdrawals','transactions','notifications','codes','news','proofs','affiliates','tickets'].map(s => (
              <button key={s} onClick={() => { setAdminSection(s as any); setActiveTab('dashboard'); }} className={`px-5 py-1.5 rounded-2xl ${adminSection === s ? 'bg-[#0EA47A] text-black' : 'bg-[#1F2937] hover:bg-[#334155]'}`}>
                {s.toUpperCase()}
              </button>
            ))}
            <button onClick={handleLogout} className="ml-auto px-5 py-1.5 text-[#94A3B8]">LOGOUT ADMIN</button>
          </div>
        )}

        {/* ===== USER PAGES ===== */}
        {!isAdmin && (
          <>
            {/* DASHBOARD */}
            {activeTab === 'dashboard' && (
              <div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
                  <div className="stat-card p-8 rounded-3xl col-span-2">
                    <div className="text-[#94A3B8] text-sm tracking-[1.5px]">TOTAL PORTFOLIO VALUE</div>
                    <div className="text-6xl font-semibold tabular-nums tracking-tighter mt-1 mb-2">{currentUser.balance.toLocaleString()}</div>
                    <div className="text-[#0EA47A]">{currentUser.currency}</div>
                    <div className="mt-8 text-xs flex gap-6 text-[#64748B]">
                      <div>TOTAL EARNED <span className="text-[#F1F5F9] font-medium tabular-nums ml-1">{currentUser.total_earned.toLocaleString()}</span></div>
                      <div>INVESTMENTS <span className="text-[#F1F5F9] font-medium ml-1">{userInvestments.length}</span></div>
                    </div>
                  </div>
                  <div className="stat-card p-8 rounded-3xl flex flex-col">
                    <div className="text-sm text-[#94A3B8]">QUICK ACTIONS</div>
                    <div className="flex-1 flex flex-col justify-center gap-3 mt-4">
                      <button onClick={() => setActiveTab('products')} className="btn-primary py-3 rounded-2xl text-sm font-medium">BROWSE PRODUCTS</button>
                      <button onClick={() => setActiveTab('deposit')} className="btn-secondary py-3 rounded-2xl text-sm">DEPOSIT FUNDS</button>
                      <button onClick={() => setActiveTab('withdraw')} className="btn-secondary py-3 rounded-2xl text-sm">REQUEST WITHDRAWAL</button>
                    </div>
                  </div>
                </div>

                {/* Active Investments Snapshot */}
                <div className="mb-8">
                  <div className="flex justify-between mb-3 items-center">
                    <div className="text-sm font-medium tracking-wider text-[#94A3B8]">ACTIVE INVESTMENTS</div>
                    <button onClick={() => setActiveTab('investments')} className="text-xs text-[#0EA47A]">VIEW ALL →</button>
                  </div>
                  {userInvestments.length === 0 ? (
                    <div className="fintech-card p-8 rounded-3xl text-center text-sm text-[#64748B]">No active investments yet. Browse Products to start earning.</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {userInvestments.slice(0, 4).map(inv => (
                        <div key={inv.id} className="fintech-card p-6 rounded-3xl">
                          <div className="font-medium">{inv.product_title}</div>
                          <div className="mt-3 flex items-baseline gap-1">
                            <span className="text-4xl font-semibold tabular-nums">{inv.amount.toLocaleString()}</span>
                            <span className="text-xs text-[#64748B]">{currentUser.currency}</span>
                          </div>
                          <div className="mt-1 text-xs text-[#0EA47A]">{inv.earn_rate}% {inv.earn_period}</div>
                          <button onClick={() => claimInvEarnings(inv.id)} className="mt-4 text-xs px-6 py-2 border border-[#334155] rounded-2xl hover:bg-[#1F2937]">CLAIM EARNINGS</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Claim Codes + Proofs */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="fintech-card p-7 rounded-3xl">
                    <div className="font-medium mb-4">CLAIM FREE CASH</div>
                    <div className="flex gap-2">
                      <input value={claimCodeStr} onChange={e => setClaimCodeStr(e.target.value.toUpperCase())} className="input flex-1 px-4 py-3 rounded-2xl text-sm" placeholder="ENTER CODE" />
                      <button onClick={redeemClaimCode} className="btn-primary px-8 rounded-2xl">CLAIM</button>
                    </div>
                    <div className="text-[10px] text-[#475569] mt-3">Admin-distributed codes. One use per account.</div>
                  </div>
                  <div onClick={() => setActiveTab('help')} className="fintech-card p-7 rounded-3xl cursor-pointer hover:border-[#475569]">
                    <div className="font-medium mb-1">TRUST &amp; PROOFS</div>
                    <div className="text-[#94A3B8] text-sm">Audited performance and withdrawal proofs. Updated monthly.</div>
                  </div>
                </div>
              </div>
            )}

            {/* PRODUCTS */}
            {activeTab === 'products' && (
              <div>
                <div className="mb-6">
                  <div className="text-xl tracking-tight font-semibold">Investment Products</div>
                  <div className="text-sm text-[#64748B]">Balanced, verified opportunities. Daily or weekly earnings.</div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.filter(p => p.status === 'approved').map(p => (
                    <div key={p.id} onClick={() => openProduct(p)} className="product-card rounded-3xl cursor-pointer group">
                      <div className="h-52 relative overflow-hidden bg-[#0F172A]">
                        <img src={p.image_url} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100" />
                        <div className="absolute top-4 right-4 bg-black/70 px-3.5 py-px text-xs rounded">{p.earn_rate}% {p.earn_period}</div>
                      </div>
                      <div className="p-5">
                        <div className="font-semibold text-lg tracking-tight">{p.title}</div>
                        <div className="mt-1.5 text-[#94A3B8] text-sm line-clamp-2">{p.description}</div>
                        <div className="flex items-baseline gap-1 mt-5">
                          <span className="text-4xl font-semibold tabular-nums tracking-tighter">{p.price.toLocaleString()}</span>
                          <span className="text-xs text-[#64748B]">{currentUser.currency}</span>
                        </div>
                        <div className="text-xs text-[#0EA47A] mt-px">{p.investors_count} investors • {p.total_invested.toLocaleString()} deployed</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* INVESTMENTS */}
            {activeTab === 'investments' && (
              <div>
                <div className="text-xl font-semibold mb-6 tracking-tight">My Investments</div>
                {userInvestments.length === 0 && <div className="fintech-card p-10 rounded-3xl text-center text-[#64748B]">No investments yet.</div>}
                <div className="space-y-3">
                  {userInvestments.map(inv => {
                    const days = Math.max(1, Math.floor((Date.now() - new Date(inv.started_at).getTime()) / 86400000));
                    const earned = Math.floor(inv.amount * (inv.earn_rate / 100) * (inv.earn_period === 'daily' ? days : Math.floor(days / 7) * 7));
                    return (
                      <div key={inv.id} className="fintech-card rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <div className="font-semibold">{inv.product_title}</div>
                          <div className="text-xs text-[#94A3B8] mt-px">Started {new Date(inv.started_at).toLocaleDateString()}</div>
                        </div>
                        <div className="flex items-center gap-8 text-sm">
                          <div><span className="text-[#64748B]">INVESTED</span><br /><span className="font-semibold tabular-nums">{inv.amount.toLocaleString()}</span></div>
                          <div><span className="text-[#64748B]">RATE</span><br /><span className="font-semibold text-[#0EA47A]">{inv.earn_rate}% {inv.earn_period}</span></div>
                          <div><span className="text-[#64748B]">EARNED</span><br /><span className="font-semibold">{earned.toLocaleString()}</span></div>
                        </div>
                        <button onClick={() => claimInvEarnings(inv.id)} className="invest-btn px-8 py-2.5 text-sm rounded-2xl text-white">CLAIM NOW</button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TRANSACTIONS */}
            {activeTab === 'transactions' && (
              <div>
                <div className="font-semibold tracking-tight text-xl mb-6">Transaction History</div>
                <div className="fintech-card rounded-3xl overflow-hidden">
                  {userTransactions.length === 0 && <div className="p-9 text-center text-sm text-[#64748B]">No transactions yet.</div>}
                  {userTransactions.map(tx => (
                    <div key={tx.id} className="table-row px-7 py-[17px] border-b border-[#1F2937] last:border-0 flex justify-between items-center text-sm">
                      <div>
                        <div className="font-medium">{tx.description}</div>
                        <div className="text-xs text-[#64748B]">{new Date(tx.created_at).toLocaleString()}</div>
                      </div>
                      <div className={`font-semibold tabular-nums ${tx.amount < 0 ? 'text-[#F87171]' : 'text-[#4ADE80]'}`}>
                        {tx.amount > 0 ? '+' : ''}{tx.amount.toLocaleString()} {currentUser.currency}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DEPOSIT */}
            {activeTab === 'deposit' && (
              <div className="max-w-lg">
                <div className="text-2xl font-semibold tracking-tight mb-6">Fund Your Account</div>
                <div className="fintech-card rounded-3xl p-8">
                  {depositStep === 'form' && (
                    <div className="space-y-5">
                      <div>
                        <div className="text-xs tracking-wider mb-2 text-[#94A3B8]">AMOUNT ({currentUser.currency})</div>
                        <input type="number" value={depositForm.amount} onChange={e => setDepositForm({ ...depositForm, amount: Number(e.target.value) })} className="input w-full px-6 py-4 text-4xl font-semibold tabular-nums rounded-2xl" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <div className="text-xs tracking-wider mb-2 text-[#94A3B8]">PHONE</div>
                          <input value={depositForm.phone} onChange={e => setDepositForm({ ...depositForm, phone: e.target.value })} className="input w-full px-4 py-3.5 rounded-2xl" placeholder="+237 6XX XXX XXX" />
                        </div>
                        <div>
                          <div className="text-xs tracking-wider mb-2 text-[#94A3B8]">OPERATOR</div>
                          <select value={depositForm.operator} onChange={e => setDepositForm({ ...depositForm, operator: e.target.value })} className="input w-full px-4 py-3.5 rounded-2xl">
                            {OPERATORS.map(o => <option key={o}>{o}</option>)}
                          </select>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs tracking-wider mb-2 text-[#94A3B8]">COUNTRY</div>
                        <select value={depositForm.country} onChange={e => setDepositForm({ ...depositForm, country: e.target.value })} className="input w-full px-4 py-3.5 rounded-2xl">
                          {SUPPORTED_COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name} — {c.currency}</option>)}
                        </select>
                      </div>
                      <button onClick={startDeposit} className="btn-primary w-full py-[17px] rounded-2xl font-semibold">INITIATE ASHTECH PAYMENT</button>
                      <div className="text-[10px] text-center text-[#475569]">Powered by Ashtech • Instant Mobile Money</div>
                    </div>
                  )}
                  {depositStep === 'processing' && (
                    <div className="text-center py-8">
                      <div className="text-xl mb-3">Processing via Ashtech...</div>
                      <button onClick={pollAshtech} className="text-[#0EA47A] underline text-sm">Check Status</button>
                    </div>
                  )}
                  {depositStep === 'otp' && (
                    <div>
                      <div className="text-sm mb-4">Enter the OTP sent to your phone</div>
                      <input value={depositForm.otp} onChange={e => setDepositForm({ ...depositForm, otp: e.target.value })} className="input w-full py-4 text-center text-2xl tracking-[8px] rounded-2xl" placeholder="000000" />
                      <button onClick={submitOTP} className="mt-4 btn-primary w-full py-4 rounded-2xl">CONFIRM OTP</button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* WITHDRAW */}
            {activeTab === 'withdraw' && (
              <div className="max-w-lg">
                <div className="text-xl font-semibold tracking-tight mb-7">Withdraw Funds</div>
                <div className="fintech-card p-8 rounded-3xl">
                  <div className="text-xs text-[#94A3B8] mb-1">AVAILABLE</div>
                  <div className="text-5xl tabular-nums mb-8 font-semibold tracking-tighter">{currentUser.balance.toLocaleString()} {currentUser.currency}</div>
                  <div className="space-y-4">
                    <input type="number" value={withdrawForm.amount} onChange={e => setWithdrawForm({ ...withdrawForm, amount: Number(e.target.value) })} className="input text-3xl py-4 px-6 w-full rounded-2xl" />
                    <div className="grid grid-cols-2 gap-3">
                      <input value={withdrawForm.phone} onChange={e => setWithdrawForm({ ...withdrawForm, phone: e.target.value })} className="input py-3 px-4 rounded-2xl" placeholder="Mobile Money Number" />
                      <select value={withdrawForm.operator} onChange={e => setWithdrawForm({ ...withdrawForm, operator: e.target.value })} className="input py-3 px-4 rounded-2xl">
                        {OPERATORS.map(o => <option key={o}>{o}</option>)}
                      </select>
                    </div>
                    <button onClick={submitWithdraw} className="btn-primary w-full py-4 mt-1 rounded-2xl">REQUEST WITHDRAWAL</button>
                    <div className="text-xs text-[#64748B]">Processed within minutes after approval. Min 1,000.</div>
                  </div>
                </div>
              </div>
            )}

            {/* TICKETS / SUPPORT */}
            {activeTab === 'tickets' && (
              <div>
                <div className="flex justify-between mb-5">
                  <div className="font-semibold text-xl tracking-tight">Support Tickets</div>
                  <button onClick={() => setSelectedTicket(null)} className="text-sm text-[#0EA47A]">+ NEW TICKET</button>
                </div>
                {!selectedTicket && (
                  <div>
                    <div className="fintech-card p-7 rounded-3xl mb-6">
                      <input value={newTicket.subject} onChange={e => setNewTicket({ ...newTicket, subject: e.target.value })} className="input w-full px-4 py-3 mb-3 rounded-2xl" placeholder="Subject" />
                      <textarea value={newTicket.message} onChange={e => setNewTicket({ ...newTicket, message: e.target.value })} className="input w-full px-4 py-3 rounded-2xl h-28" placeholder="Describe your issue..." />
                      <button onClick={submitNewTicket} className="btn-primary mt-3 px-9 py-2.5 rounded-2xl">SUBMIT TICKET</button>
                    </div>
                    <div className="space-y-2">
                      {tickets.filter(t => t.user_id === currentUser.id).map(t => (
                        <div key={t.id} onClick={() => setSelectedTicket(t)} className="fintech-card px-6 py-4 rounded-2xl flex justify-between cursor-pointer">
                          <div>{t.subject}</div>
                          <div className="status-pill bg-[#1F2937] text-[#94A3B8]">{t.status}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {selectedTicket && (
                  <div className="fintech-card rounded-3xl p-8">
                    <div className="flex justify-between mb-7">
                      <div className="font-semibold">{selectedTicket.subject}</div>
                      <button onClick={() => setSelectedTicket(null)}><SVGIcon name="close" /></button>
                    </div>
                    <div className="space-y-4 max-h-[380px] overflow-auto mb-6 pr-2">
                      {selectedTicket.messages.map((m, i) => (
                        <div key={i} className={`flex ${m.sender === 'admin' ? 'justify-start' : 'justify-end'}`}>
                          <div className={`max-w-[82%] px-5 py-3 rounded-2xl ${m.sender === 'admin' ? 'bg-[#1F2937]' : 'bg-[#0EA47A] text-black'}`}>
                            <div className="text-xs opacity-70 mb-px">{m.sender_name}</div>
                            {m.message}
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input value={ticketReply} onChange={e => setTicketReply(e.target.value)} className="input flex-1 rounded-2xl px-5" placeholder="Write reply..." />
                      <button onClick={sendTicketReply} className="btn-primary px-9 rounded-2xl">SEND</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div>
                <div className="flex justify-between mb-5"><div className="font-semibold tracking-tight text-xl">Notifications</div><button onClick={markAllRead} className="text-xs">MARK ALL READ</button></div>
                {userNotifications.length === 0 && <div className="text-[#64748B]">No notifications.</div>}
                {userNotifications.map(n => (
                  <div key={n.id} className="fintech-card p-5 rounded-3xl mb-2 flex justify-between">
                    <div><div className="font-medium">{n.title}</div><div className="text-sm text-[#94A3B8]">{n.body}</div></div>
                    <div className="text-xs text-[#475569] whitespace-nowrap pl-6">{new Date(n.created_at).toLocaleDateString()}</div>
                  </div>
                ))}
              </div>
            )}

            {/* ACCOUNT */}
            {activeTab === 'account' && (
              <div className="max-w-lg">
                <div className="font-semibold text-2xl tracking-[-1px] mb-8">Account</div>
                <div className="space-y-4">
                  <div className="fintech-card p-7 rounded-3xl">
                    <div className="text-sm text-[#94A3B8]">NAME</div>
                    <div className="text-xl font-medium mt-px">{currentUser.name}</div>
                  </div>
                  <div className="fintech-card p-7 rounded-3xl">
                    <div className="text-sm text-[#94A3B8]">EMAIL</div>
                    <div>{currentUser.email}</div>
                  </div>
                  <div className="fintech-card p-7 rounded-3xl">
                    <div className="text-sm text-[#94A3B8]">PHONE / COUNTRY</div>
                    <div>{currentUser.phone} — {currentUser.country_code} ({currentUser.currency})</div>
                  </div>
                  <div className="fintech-card p-7 rounded-3xl">
                    <div className="text-sm text-[#94A3B8]">REFERRAL CODE</div>
                    <div className="font-mono text-[#0EA47A]">{currentUser.referral_code}</div>
                  </div>
                </div>
                <button onClick={handleLogout} className="mt-7 text-sm text-red-400">SIGN OUT</button>
              </div>
            )}

            {/* HELP / HOW IT WORKS + PROOFS */}
            {activeTab === 'help' && (
              <div className="max-w-3xl">
                <div className="font-semibold tracking-[-1px] text-3xl mb-8">How Kash Invest Works</div>
                <div className="space-y-4 mb-12 text-[#94A3B8]">
                  <div>1. Deposit funds using Mobile Money (Ashtech). Minimum 500.</div>
                  <div>2. Select a product and invest. Earn daily or weekly returns.</div>
                  <div>3. Claim earnings directly to your balance at any time.</div>
                  <div>4. Withdraw to your mobile wallet. Admin approval is fast.</div>
                </div>

                <div className="font-semibold mb-4">TRUST &amp; PROOFS</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {proofs.map(p => (
                    <div key={p.id} className="fintech-card rounded-3xl overflow-hidden">
                      <img src={p.image_url} className="w-full h-56 object-cover" />
                      <div className="p-6"><div className="font-medium">{p.title}</div><div className="text-sm text-[#94A3B8]">{p.description}</div></div>
                    </div>
                  ))}
                </div>

                <div className="mt-9 text-xs text-[#475569]">All investments are real operating businesses. Returns are variable but historically stable.</div>
              </div>
            )}
          </>
        )}

        {/* ===== ADMIN PANEL ===== */}
        {isAdmin && (
          <div className="admin-section rounded-3xl p-7">
            {/* USERS */}
            {adminSection === 'users' && (
              <>
                <div className="flex justify-between items-center mb-6">
                  <div className="text-xl tracking-tight font-semibold">All Users ({allUsers.length})</div>
                  <input value={adminUsersFilter} onChange={e => setAdminUsersFilter(e.target.value)} placeholder="Search users" className="input px-4 py-2 text-sm rounded-2xl w-64" />
                </div>
                <div className="space-y-2 text-sm">
                  {filteredUsers.map(u => (
                    <div key={u.id} className="bg-[#0B111F] p-5 rounded-2xl flex flex-wrap gap-x-8 gap-y-2 items-center">
                      <div className="flex-1 min-w-[160px]">{u.name} <span className="text-[#64748B] text-xs">({u.email})</span></div>
                      <div className="text-[#94A3B8]">{u.balance.toLocaleString()} {u.currency}</div>
                      <div className="text-xs px-3 py-px bg-[#1F2937] rounded">{u.status}</div>
                      <div className="flex gap-1.5">
                        <button onClick={() => adminActionUser(u.id, 'credit', 5000)} className="px-3 py-1 bg-[#1F2937] rounded text-xs">+5K</button>
                        <button onClick={() => adminActionUser(u.id, 'deduct', 2000)} className="px-3 py-1 bg-[#1F2937] rounded text-xs">-2K</button>
                        <button onClick={() => adminActionUser(u.id, 'warn')} className="px-3 py-1 bg-[#1F2937] rounded text-xs">WARN</button>
                        <button onClick={() => adminActionUser(u.id, u.status === 'suspended' ? 'unsuspend' : 'suspend')} className="px-3 py-1 bg-[#1F2937] rounded text-xs">{u.status === 'suspended' ? 'UNSUSPEND' : 'SUSPEND'}</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* PRODUCTS */}
            {adminSection === 'products' && (
              <div>
                <div className="text-xl font-semibold mb-6">Manage Products</div>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <div className="text-sm mb-3 text-[#94A3B8]">ADD NEW PRODUCT</div>
                    <div className="space-y-3">
                      <input value={adminNewProduct.title} onChange={e => setAdminNewProduct({ ...adminNewProduct, title: e.target.value })} className="input w-full px-4 py-2.5 rounded-2xl" placeholder="Product Title" />
                      <textarea value={adminNewProduct.description} onChange={e => setAdminNewProduct({ ...adminNewProduct, description: e.target.value })} className="input w-full px-4 py-2.5 rounded-2xl h-20" placeholder="Description" />
                      <div className="grid grid-cols-2 gap-3">
                        <input type="number" value={adminNewProduct.price} onChange={e => setAdminNewProduct({ ...adminNewProduct, price: +e.target.value })} className="input px-4 py-2.5 rounded-2xl" placeholder="Entry Price" />
                        <input type="number" step="0.1" value={adminNewProduct.earn_rate} onChange={e => setAdminNewProduct({ ...adminNewProduct, earn_rate: +e.target.value })} className="input px-4 py-2.5 rounded-2xl" placeholder="Earn % (2.2)" />
                      </div>
                      <div className="flex gap-3">
                        <select value={adminNewProduct.earn_period} onChange={e => setAdminNewProduct({ ...adminNewProduct, earn_period: e.target.value as any })} className="input px-4 py-2.5 rounded-2xl flex-1">
                          <option value="daily">Daily</option><option value="weekly">Weekly</option>
                        </select>
                        <input value={adminNewProduct.image_url} onChange={e => setAdminNewProduct({ ...adminNewProduct, image_url: e.target.value })} className="input px-4 py-2.5 rounded-2xl flex-[2]" placeholder="Image URL" />
                      </div>
                      <button onClick={adminCreateProd} className="btn-primary px-10 py-3 rounded-2xl">CREATE PRODUCT</button>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm mb-3 text-[#94A3B8]">EXISTING PRODUCTS</div>
                    {products.map(p => (
                      <div key={p.id} className="bg-[#0B111F] mb-2 p-4 rounded-2xl flex justify-between items-center text-sm">
                        <div>{p.title} • {p.price} • {p.earn_rate}%</div>
                        <button onClick={() => adminDeleteProd(p.id)} className="text-[#F87171]"><SVGIcon name="trash" className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* WITHDRAWALS */}
            {adminSection === 'withdrawals' && (
              <div>
                <div className="text-xl font-semibold mb-6">Withdrawals</div>
                {withdrawals.length === 0 && <div>No withdrawals</div>}
                {withdrawals.map(w => (
                  <div key={w.id} className="bg-[#0B111F] p-5 mb-2 rounded-2xl flex justify-between">
                    <div>{w.user_name} — {w.amount} {w.currency} → {w.phone} ({w.operator})</div>
                    <div>
                      {w.status === 'pending' ? (
                        <>
                          <button onClick={() => adminProcessWd(w.id, true)} className="btn-primary mr-2 px-6 py-1 rounded-xl text-xs">APPROVE</button>
                          <button onClick={() => adminProcessWd(w.id, false)} className="btn-danger px-5 py-1 rounded-xl text-xs">DECLINE</button>
                        </>
                      ) : <span className="text-xs px-3 py-px bg-[#1F2937] rounded">{w.status}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TRANSACTIONS */}
            {adminSection === 'transactions' && (
              <div><div className="font-semibold mb-5 text-xl">All Transactions</div>
                <div className="fintech-card rounded-3xl overflow-hidden">{transactions.slice(0, 50).map(tx => <div key={tx.id} className="px-6 py-3 border-b border-[#1F2937] flex text-sm justify-between"><span>{tx.description}</span><span className="tabular-nums">{tx.amount}</span></div>)}</div>
              </div>
            )}

            {/* NOTIFICATIONS */}
            {adminSection === 'notifications' && (
              <div className="max-w-lg">
                <div className="text-xl font-semibold mb-6">Broadcast Notifications</div>
                <select value={adminNotif.target} onChange={e => setAdminNotif({ ...adminNotif, target: e.target.value })} className="input w-full py-3 px-4 rounded-2xl mb-3">
                  <option value="all">ALL USERS</option><option value="active">ACTIVE ONLY</option><option value="new">NEW (7 DAYS)</option><option value="specific">SELECTED</option>
                </select>
                <input value={adminNotif.title} onChange={e => setAdminNotif({ ...adminNotif, title: e.target.value })} className="input w-full mb-3 px-5 py-3 rounded-2xl" placeholder="Title" />
                <textarea value={adminNotif.body} onChange={e => setAdminNotif({ ...adminNotif, body: e.target.value })} className="input w-full px-5 py-3 rounded-2xl h-24" placeholder="Message body..." />
                <button onClick={sendAdminNotification} className="btn-primary mt-3 w-full py-3 rounded-2xl">SEND NOTIFICATION</button>
              </div>
            )}

            {/* CODES */}
            {adminSection === 'codes' && (
              <div>
                <div className="font-semibold mb-5">Claim Codes &amp; Discounts</div>
                <div className="flex flex-wrap gap-3 mb-6">
                  <input value={adminNewCode.code} onChange={e => setAdminNewCode({ ...adminNewCode, code: e.target.value })} placeholder="CODE" className="input px-4 py-2 rounded-2xl" />
                  <input type="number" value={adminNewCode.amount} onChange={e => setAdminNewCode({ ...adminNewCode, amount: +e.target.value })} placeholder="Amount" className="input px-4 py-2 rounded-2xl w-28" />
                  <button onClick={createAdminCode} className="btn-primary px-8 rounded-2xl">CREATE CODE</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">{codes.map(c => <div key={c.id} className="bg-[#0B111F] p-4 rounded-2xl text-sm">{c.code} — {c.is_claim_code ? `${c.amount} cash` : `${c.discount_percent}%`}</div>)}</div>
              </div>
            )}

            {/* NEWS / UPDATES */}
            {adminSection === 'news' && (
              <div>
                <div className="font-semibold mb-4 text-xl">Publish Updates</div>
                <div className="flex gap-3 mb-3">
                  <input value={adminNewsForm.title} onChange={e => setAdminNewsForm({ ...adminNewsForm, title: e.target.value })} className="input flex-1 px-4 py-2 rounded-2xl" placeholder="Title" />
                  <button onClick={addAdminNews} className="btn-primary px-8 rounded-2xl">PUBLISH</button>
                </div>
                <textarea value={adminNewsForm.content} onChange={e => setAdminNewsForm({ ...adminNewsForm, content: e.target.value })} className="input w-full h-24 px-4 py-3 rounded-2xl mb-2" />
                {news.map(n => <div key={n.id} className="bg-[#0B111F] p-4 mb-px rounded text-sm">{n.title}</div>)}
              </div>
            )}

            {/* PROOFS */}
            {adminSection === 'proofs' && (
              <div>
                <div className="font-semibold mb-4">Add Trust Proofs</div>
                <div className="grid grid-cols-3 gap-3">
                  <input placeholder="Title" value={adminProofForm.title} onChange={e => setAdminProofForm({ ...adminProofForm, title: e.target.value })} className="input px-4 py-2 rounded-2xl" />
                  <input placeholder="Description" value={adminProofForm.description} onChange={e => setAdminProofForm({ ...adminProofForm, description: e.target.value })} className="input px-4 py-2 rounded-2xl" />
                  <div className="flex gap-2">
                    <input placeholder="Image URL" value={adminProofForm.image} onChange={e => setAdminProofForm({ ...adminProofForm, image: e.target.value })} className="input flex-1 px-4 py-2 rounded-2xl" />
                    <button onClick={addAdminProof} className="btn-primary px-6 rounded-2xl">ADD</button>
                  </div>
                </div>
                <div className="mt-6 grid md:grid-cols-2 gap-3">{proofs.map(p => <div key={p.id} className="bg-[#0B111F] rounded-2xl p-4 text-sm">{p.title}</div>)}</div>
              </div>
            )}

            {/* AFFILIATES */}
            {adminSection === 'affiliates' && (
              <div>
                <div className="font-semibold tracking-tight text-xl mb-5">Live Affiliate Performance</div>
                {affiliates.length === 0 ? <div className="text-sm text-[#64748B]">No affiliate activity yet.</div> :
                  affiliates.map(a => <div key={a.id} className="bg-[#0B111F] p-4 mb-2 rounded-2xl flex justify-between text-sm"><span>{a.referrer_name} → {a.referred_name || 'Pending'}</span><span>{a.earnings} earned • {a.clicks} clicks</span></div>)}
              </div>
            )}

            {/* TICKETS (FULL MESSAGE PAGE) */}
            {adminSection === 'tickets' && (
              <div>
                <div className="font-semibold mb-4 text-xl">User Support Tickets</div>
                {!selectedTicket && tickets.map(t => (
                  <div key={t.id} onClick={() => setSelectedTicket(t)} className="bg-[#0B111F] mb-2 p-5 rounded-2xl cursor-pointer flex justify-between">
                    <div>{t.user_name} — {t.subject} <span className="text-xs text-[#475569]">({t.messages.length})</span></div>
                    <div className="status-pill bg-[#1F2937]">{t.status}</div>
                  </div>
                ))}
                {selectedTicket && (
                  <div className="bg-[#0B111F] rounded-3xl p-8">
                    <div className="flex justify-between mb-6"><div className="font-medium">{selectedTicket.subject} — {selectedTicket.user_name}</div><button onClick={() => setSelectedTicket(null)}><SVGIcon name="close" /></button></div>
                    <div className="max-h-[400px] overflow-auto space-y-4 mb-6">
                      {selectedTicket.messages.map((m, idx) => (
                        <div key={idx} className={m.sender === 'admin' ? 'text-right' : ''}>
                          <div className={`inline-block px-5 py-3 rounded-2xl ${m.sender === 'admin' ? 'bg-[#0EA47A] text-black' : 'bg-[#1F2937]'}`}>{m.message}</div>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-3">
                      <input value={adminReply} onChange={e => setAdminReply(e.target.value)} className="input flex-1 px-5 py-3 rounded-2xl" placeholder="Reply to user" />
                      <button onClick={replyAdminTicket} className="btn-primary px-8 rounded-2xl">REPLY</button>
                      <button onClick={() => { closeTicket(selectedTicket.id); refreshAll(); setSelectedTicket(null); }} className="px-5 border border-[#334155] rounded-2xl">CLOSE</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* PRODUCT DRAWER */}
      {drawerOpen && selectedProduct && (
        <div className="fixed inset-0 z-[70] bg-black/70 flex" onClick={() => setDrawerOpen(false)}>
          <div className="drawer ml-auto w-full max-w-[440px] bg-[#0F172A] h-full p-7 overflow-auto" onClick={e => e.stopPropagation()}>
            <button onClick={() => { setDrawerOpen(false); setSelectedProduct(null); }} className="mb-6"><SVGIcon name="close" /></button>
            <img src={selectedProduct.image_url} className="w-full h-60 rounded-2xl object-cover mb-6" />
            <div className="text-2xl font-semibold tracking-[-0.5px]">{selectedProduct.title}</div>
            <div className="mt-2 text-[#0EA47A] font-medium">{selectedProduct.earn_rate}% {selectedProduct.earn_period} • {selectedProduct.price.toLocaleString()} {currentUser.currency}</div>
            <div className="my-6 text-[#94A3B8] leading-relaxed text-[15px]">{selectedProduct.description}</div>

            {investStep === 'select' && (
              <>
                <div className="mb-4 text-sm text-[#94A3B8]">PAYMENT METHOD</div>
                <div className="space-y-3">
                  <button onClick={() => executeInvestment(true)} className="btn-primary w-full py-4 rounded-2xl">PAY WITH BALANCE</button>
                  <div className="text-center text-xs text-[#64748B] my-2">— OR —</div>
                  <button onClick={() => setInvestStep('pay')} className="btn-secondary w-full py-4 rounded-2xl">PAY WITH ASHTECH (MOBILE MONEY)</button>
                </div>
              </>
            )}

            {investStep === 'pay' && (
              <div className="space-y-4">
                <input value={investForm.phone} onChange={e => setInvestForm({ ...investForm, phone: e.target.value })} className="input w-full px-4 py-3 rounded-2xl" placeholder="Mobile Number" />
                <select value={investForm.operator} onChange={e => setInvestForm({ ...investForm, operator: e.target.value })} className="input w-full px-4 py-3 rounded-2xl">{OPERATORS.map(o => <option key={o}>{o}</option>)}</select>
                <select value={investForm.country} onChange={e => setInvestForm({ ...investForm, country: e.target.value })} className="input w-full px-4 py-3 rounded-2xl">
                  {SUPPORTED_COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
                </select>
                <input value={investForm.discount} onChange={e => setInvestForm({ ...investForm, discount: e.target.value })} placeholder="Discount / Claim code (optional)" className="input w-full px-4 py-3 rounded-2xl" />
                <button onClick={() => executeInvestment(false)} className="btn-primary w-full py-4 rounded-2xl mt-2">PAY {selectedProduct.price} {currentUser.currency}</button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="h-16" />
      <PWAInstall />
    </div>
  );
}
