import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, BalanceRequest, Investment, Withdrawal, UserMessage, STORES, REFERRAL_EARNINGS } from '../types';

// Generate unique ID
const generateId = () => Math.random().toString(36).substring(2, 15);

// Generate referral code
const generateReferralCode = () => Math.random().toString(36).substring(2, 8).toUpperCase();

interface AppContextType {
  // Auth
  currentUser: User | null;
  isAdmin: boolean;
  login: (phone: string, password: string) => boolean;
  register: (phone: string, password: string, referralCode?: string) => boolean;
  logout: () => void;

  // Users Management
  users: User[];
  getUserById: (id: string) => User | undefined;
  getReferrals: (userId: string) => User[];

  // Balance Requests
  balanceRequests: BalanceRequest[];
  addBalanceRequest: (userId: string, amount: number, depositType: 'balance' | 'investment', transactionHash?: string, paymentProof?: string) => void;
  approveBalanceRequest: (requestId: string) => void;
  rejectBalanceRequest: (requestId: string) => void;

  // Investments
  investments: Investment[];
  addInvestment: (userId: string, machineId: string, storeType: string, amount: number) => void;
  approveInvestment: (investmentId: string) => void;
  rejectInvestment: (investmentId: string) => void;

  // Withdrawals
  withdrawals: Withdrawal[];
  addWithdrawal: (userId: string, amount: number, aptosId?: string) => boolean;
  approveWithdrawal: (withdrawalId: string) => void;
  rejectWithdrawal: (withdrawalId: string) => void;

  // Referral Earnings
  calculateReferralEarnings: (userId: string) => number;
  getReferralEarningsByStore: (userId: string) => Record<string, number>;

  // User Balance
  updateUserBalance: (userId: string, amount: number) => void;
  deductFromBalance: (userId: string, amount: number) => boolean;
  updateUser: (userId: string, updates: Partial<User>) => void;

  // Daily Profit Processing
  processDailyProfits: () => void;

  // Messages
  messages: UserMessage[];
  sendMessage: (toUserId: string, content: string) => void;
  getMessagesForUser: (userId: string) => UserMessage[];
  markMessageAsRead: (messageId: string) => void;
  getUnreadCount: (userId: string) => number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

interface AppProviderProps {
  children: ReactNode;
}

// Local Storage Keys - Using sacshop prefix
const STORAGE_KEYS = {
  USERS: 'sacshop_users',
  BALANCE_REQUESTS: 'sacshop_balance_requests',
  INVESTMENTS: 'sacshop_investments',
  WITHDRAWALS: 'sacshop_withdrawals',
  LAST_PROFIT_DATE: 'sacshop_last_profit_date',
  MESSAGES: 'sacshop_messages',
};

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [balanceRequests, setBalanceRequests] = useState<BalanceRequest[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [messages, setMessages] = useState<UserMessage[]>([]);

  const isAdmin = currentUser?.id === '1001' && currentUser?.role === 'admin';

  // Load data from localStorage on mount
  useEffect(() => {
    const savedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
    const savedBalanceRequests = localStorage.getItem(STORAGE_KEYS.BALANCE_REQUESTS);
    const savedInvestments = localStorage.getItem(STORAGE_KEYS.INVESTMENTS);
    const savedWithdrawals = localStorage.getItem(STORAGE_KEYS.WITHDRAWALS);
    const savedMessages = localStorage.getItem(STORAGE_KEYS.MESSAGES);

    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      // Initialize with admin user
      const adminUser: User = {
        id: '1001',
        phone: '0766923342',
        password: '10291029',
        role: 'admin',
        referralCode: '1001',
        balance: 0,
        referrals: [],
        referralEarnings: 0,
        storeType: 'premium',
        completedTasks: [],
        createdAt: new Date().toISOString(),
      };
      setUsers([adminUser]);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([adminUser]));
    }

    if (savedBalanceRequests) {
      setBalanceRequests(JSON.parse(savedBalanceRequests));
    }

    if (savedInvestments) {
      setInvestments(JSON.parse(savedInvestments));
    }

    if (savedWithdrawals) {
      setWithdrawals(JSON.parse(savedWithdrawals));
    }

    if (savedMessages) {
      setMessages(JSON.parse(savedMessages));
    }
  }, []);

  // Save users to localStorage
  useEffect(() => {
    if (users.length > 0) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }
  }, [users]);

  // Save balance requests to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BALANCE_REQUESTS, JSON.stringify(balanceRequests));
  }, [balanceRequests]);

  // Save investments to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INVESTMENTS, JSON.stringify(investments));
  }, [investments]);

  // Save withdrawals to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WITHDRAWALS, JSON.stringify(withdrawals));
  }, [withdrawals]);

  // Save messages to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  // Send message
  const sendMessage = (toUserId: string, content: string) => {
    if (!currentUser) return;

    const newMessage: UserMessage = {
      id: generateId(),
      fromUserId: currentUser.id,
      toUserId,
      content,
      status: 'unread',
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, newMessage]);
  };

  // Get messages for user
  const getMessagesForUser = (userId: string): UserMessage[] => {
    return messages.filter(
      (m) => m.toUserId === userId || m.fromUserId === userId
    ).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  };

  // Mark message as read
  const markMessageAsRead = (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, status: 'read' as const } : m
      )
    );
  };

  // Get unread count
  const getUnreadCount = (userId: string): number => {
    return messages.filter(
      (m) => m.toUserId === userId && m.status === 'unread'
    ).length;
  };

  // Login
  const login = (phone: string, password: string): boolean => {
    const user = users.find((u) => u.phone === phone && u.password === password);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  // Register
  const register = (phone: string, password: string, referralCode?: string): boolean => {
    // Check if phone already exists
    if (users.find((u) => u.phone === phone)) {
      return false;
    }

    const newUserId = generateId();
    const newReferralCode = generateReferralCode();

    const newUser: User = {
      id: newUserId,
      phone,
      password,
      role: 'user',
      referralCode: newReferralCode,
      referredBy: referralCode || undefined,
      balance: 0,
      referrals: [],
      referralEarnings: 0,
      storeType: undefined,
      completedTasks: [],
      createdAt: new Date().toISOString(),
    };

    setUsers((prev) => [...prev, newUser]);

    // Update referrer's referrals
    if (referralCode) {
      const referrer = users.find((u) => u.referralCode === referralCode);
      if (referrer) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === referrer.id
              ? { ...u, referrals: [...u.referrals, newUserId] }
              : u
          )
        );
      }
    }

    setCurrentUser(newUser);
    return true;
  };

  // Logout
  const logout = () => {
    setCurrentUser(null);
  };

  // Get user by ID
  const getUserById = (id: string): User | undefined => {
    return users.find((u) => u.id === id);
  };

  // Get user's referrals
  const getReferrals = (userId: string): User[] => {
    const user = users.find((u) => u.id === userId);
    if (!user) return [];
    return user.referrals.map((refId) => users.find((u) => u.id === refId)).filter(Boolean) as User[];
  };

  // Add balance request with new fields
  const addBalanceRequest = (userId: string, amount: number, depositType: 'balance' | 'investment', transactionHash?: string, paymentProof?: string) => {
    const user = users.find((u) => u.id === userId);
    if (!user) return;

    const request: BalanceRequest = {
      id: generateId(),
      userId,
      userPhone: user.phone,
      amount,
      depositType,
      status: 'pending',
      transactionHash,
      paymentProof,
      walletAddress: '0x52c460b9d0bff705767d7e45f0401f06ef72032917f0da7420cbe334c2ad6cf0',
      createdAt: new Date().toISOString(),
    };

    setBalanceRequests((prev) => [...prev, request]);
  };

  // Approve balance request
  const approveBalanceRequest = (requestId: string) => {
    const request = balanceRequests.find((r) => r.id === requestId);
    if (!request) return;

    // Add balance to user
    setUsers((prev) =>
      prev.map((u) =>
        u.id === request.userId
          ? { ...u, balance: u.balance + request.amount }
          : u
      )
    );

    // Update request status
    setBalanceRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: 'approved' as const } : r
      )
    );

    // Update current user if it's the same user
    if (currentUser?.id === request.userId) {
      setCurrentUser((prev) =>
        prev ? { ...prev, balance: prev.balance + request.amount } : null
      );
    }
  };

  // Reject balance request
  const rejectBalanceRequest = (requestId: string) => {
    setBalanceRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: 'rejected' as const } : r
      )
    );
  };

  // Add investment
  const addInvestment = (userId: string, machineId: string, storeType: string, amount: number) => {
    const investment: Investment = {
      id: generateId(),
      userId,
      machineId,
      storeType: storeType as any,
      amount,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    setInvestments((prev) => [...prev, investment]);
  };

  // Approve investment
  const approveInvestment = (investmentId: string) => {
    const investment = investments.find((i) => i.id === investmentId);
    if (!investment) return;

    // Update user store type if higher
    const user = users.find((u) => u.id === investment.userId);
    if (user) {
      const storeOrder = ['bronze', 'gold', 'platinum', 'premium'];
      const currentIndex = user.storeType ? storeOrder.indexOf(user.storeType) : -1;
      const newIndex = storeOrder.indexOf(investment.storeType);

      if (newIndex > currentIndex) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === investment.userId
              ? { ...u, storeType: investment.storeType }
              : u
          )
        );
      }

      // Deduct from balance
      setUsers((prev) =>
        prev.map((u) =>
          u.id === investment.userId
            ? { ...u, balance: u.balance - investment.amount }
            : u
        )
      );

      // Calculate and add referral earnings
      if (user.referredBy) {
        const referrer = users.find((u) => u.referralCode === user.referredBy);
        if (referrer && referrer.storeType) {
          const earnings = REFERRAL_EARNINGS[referrer.storeType][investment.storeType];
          if (earnings > 0) {
            setUsers((prev) =>
              prev.map((u) =>
                u.id === referrer.id
                  ? { ...u, balance: u.balance + earnings, referralEarnings: u.referralEarnings + earnings }
                  : u
              )
            );
          }
        }
      }
    }

    // Update investment status
    setInvestments((prev) =>
      prev.map((i) =>
        i.id === investmentId ? { ...i, status: 'approved' as const } : i
      )
    );

    // Update current user
    if (currentUser) {
      const updatedUser = users.find((u) => u.id === currentUser.id);
      if (updatedUser) {
        setCurrentUser(updatedUser);
      }
    }
  };

  // Reject investment
  const rejectInvestment = (investmentId: string) => {
    setInvestments((prev) =>
      prev.map((i) =>
        i.id === investmentId ? { ...i, status: 'rejected' as const } : i
      )
    );
  };

  // Add withdrawal
  const addWithdrawal = (userId: string, amount: number, aptosId?: string): boolean => {
    const user = users.find((u) => u.id === userId);
    if (!user || user.balance < amount) return false;

    const withdrawal: Withdrawal = {
      id: generateId(),
      userId,
      userPhone: user.phone,
      amount,
      status: 'pending',
      aptosId,
      createdAt: new Date().toISOString(),
    };

    setWithdrawals((prev) => [...prev, withdrawal]);

    // Temporarily deduct balance
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, balance: u.balance - amount } : u
      )
    );

    // Update current user
    if (currentUser?.id === userId) {
      setCurrentUser((prev) =>
        prev ? { ...prev, balance: prev.balance - amount } : null
      );
    }

    return true;
  };

  // Approve withdrawal
  const approveWithdrawal = (withdrawalId: string) => {
    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawalId ? { ...w, status: 'approved' as const } : w
      )
    );
  };

  // Reject withdrawal
  const rejectWithdrawal = (withdrawalId: string) => {
    const withdrawal = withdrawals.find((w) => w.id === withdrawalId);
    if (!withdrawal) return;

    // Refund balance
    setUsers((prev) =>
      prev.map((u) =>
        u.id === withdrawal.userId
          ? { ...u, balance: u.balance + withdrawal.amount }
          : u
      )
    );

    // Update withdrawal status
    setWithdrawals((prev) =>
      prev.map((w) =>
        w.id === withdrawalId ? { ...w, status: 'rejected' as const } : w
      )
    );

    // Update current user
    if (currentUser?.id === withdrawal.userId) {
      const updatedUser = users.find((u) => u.id === currentUser?.id);
      if (updatedUser) {
        setCurrentUser(updatedUser);
      }
    }
  };

  // Calculate referral earnings
  const calculateReferralEarnings = (userId: string): number => {
    const user = users.find((u) => u.id === userId);
    return user?.referralEarnings || 0;
  };

  // Get referral earnings by store type
  const getReferralEarningsByStore = (userId: string): Record<string, number> => {
    const user = users.find((u) => u.id === userId);
    if (!user) return {};

    const earnings: Record<string, number> = {
      bronze: 0,
      gold: 0,
      platinum: 0,
      premium: 0,
    };

    user.referrals.forEach((refId) => {
      const refUser = users.find((u) => u.id === refId);
      if (refUser?.storeType) {
        earnings[refUser.storeType] += REFERRAL_EARNINGS[user.storeType || 'bronze'][refUser.storeType];
      }
    });

    return earnings;
  };

  // Update user balance
  const updateUserBalance = (userId: string, amount: number) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, balance: u.balance + amount } : u
      )
    );

    if (currentUser?.id === userId) {
      setCurrentUser((prev) =>
        prev ? { ...prev, balance: prev.balance + amount } : null
      );
    }
  };

  // Deduct from balance
  const deductFromBalance = (userId: string, amount: number): boolean => {
    const user = users.find((u) => u.id === userId);
    if (!user || user.balance < amount) return false;

    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, balance: u.balance - amount } : u
      )
    );

    if (currentUser?.id === userId) {
      setCurrentUser((prev) =>
        prev ? { ...prev, balance: prev.balance - amount } : null
      );
    }

    return true;
  };

  // Update user
  const updateUser = (userId: string, updates: Partial<User>) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, ...updates } : u
      )
    );

    if (currentUser?.id === userId) {
      setCurrentUser((prev) =>
        prev ? { ...prev, ...updates } : null
      );
    }
  };

  // Process daily profits
  const processDailyProfits = () => {
    const today = new Date().toDateString();
    const lastProfitDate = localStorage.getItem(STORAGE_KEYS.LAST_PROFIT_DATE);

    if (lastProfitDate === today) return;

    // Calculate daily profits for all users with investments
    investments
      .filter((inv) => inv.status === 'approved')
      .forEach((inv) => {
        const user = users.find((u) => u.id === inv.userId);
        if (user) {
          const store = STORES.find((s) => s.type === inv.storeType);
          if (store) {
            setUsers((prev) =>
              prev.map((u) =>
                u.id === inv.userId ? { ...u, balance: u.balance + store.dailyProfit } : u
              )
            );
          }
        }
      });

    localStorage.setItem(STORAGE_KEYS.LAST_PROFIT_DATE, today);

    // Update current user
    if (currentUser) {
      const updatedUser = users.find((u) => u.id === currentUser.id);
      if (updatedUser) {
        setCurrentUser(updatedUser);
      }
    }
  };

  // Process daily profits on mount and every minute
  useEffect(() => {
    processDailyProfits();
    const interval = setInterval(processDailyProfits, 60000);
    return () => clearInterval(interval);
  }, []);

  // Update current user when users change
  useEffect(() => {
    if (currentUser) {
      const updatedUser = users.find((u) => u.id === currentUser.id);
      if (updatedUser) {
        setCurrentUser(updatedUser);
      }
    }
  }, [users]);

  const value: AppContextType = {
    currentUser,
    isAdmin,
    login,
    register,
    logout,
    users,
    getUserById,
    getReferrals,
    balanceRequests,
    addBalanceRequest,
    approveBalanceRequest,
    rejectBalanceRequest,
    investments,
    addInvestment,
    approveInvestment,
    rejectInvestment,
    withdrawals,
    addWithdrawal,
    approveWithdrawal,
    rejectWithdrawal,
    calculateReferralEarnings,
    getReferralEarningsByStore,
    updateUserBalance,
    deductFromBalance,
    updateUser,
    processDailyProfits,
    messages,
    sendMessage,
    getMessagesForUser,
    markMessageAsRead,
    getUnreadCount,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContext;