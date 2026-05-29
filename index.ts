// User Types
export type UserRole = 'admin' | 'manager' | 'user';

export interface User {
  id: string;
  phone: string;
  password: string;
  role: UserRole;
  referralCode: string;
  referredBy?: string;
  balance: number;
  referrals: string[];
  referralEarnings: number;
  storeType?: StoreType;
  completedTasks: string[];
  lastTaskDate?: string;
  createdAt: string;
}

// Store Types
export type StoreType = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'premium';

export interface Store {
  id: string;
  type: StoreType;
  name: string;
  nameAr: string;
  price: number;
  dailyProfit: number;
  description: string;
  color: string;
  isLocked?: boolean;
}

// Machine Category
export type MachineCategory = 'razor' | 'grass' | 'cleaning' | 'construction';

export interface Machine {
  id: string;
  name: string;
  nameAr: string;
  category: MachineCategory;
  categoryAr: string;
  price: number;
  dailyProfit: number;
  description: string;
  features: string[];
}

// Investment Types
export interface Investment {
  id: string;
  userId: string;
  machineId: string;
  storeType: StoreType;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

// Deposit Type
export type DepositType = 'balance' | 'investment';

// Balance Request Types
export interface BalanceRequest {
  id: string;
  userId: string;
  userPhone: string;
  amount: number;
  depositType: DepositType;
  status: 'pending' | 'approved' | 'rejected';
  transactionHash?: string;
  paymentProof?: string; // Base64 image of payment proof
  walletAddress: string;
  createdAt: string;
}

// Withdrawal Types
export interface Withdrawal {
  id: string;
  userId: string;
  userPhone: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  aptosId?: string;
  createdAt: string;
}

// User Message Types
export interface UserMessage {
  id: string;
  fromUserId: string;
  toUserId: string;
  content: string;
  status: 'unread' | 'read';
  createdAt: string;
}

// Task Types
export interface Task {
  id: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  reward: number;
  type: 'daily' | 'special' | 'product';
  icon: string;
}

export interface UserTask {
  taskId: string;
  completedAt: string;
  reward: number;
}

// Product Types (for rewards)
export interface Product {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  image: string;
  pointsRequired: number;
  stock: number;
}

// Referral Earnings by Store Type
export const REFERRAL_EARNINGS: Record<StoreType, Record<StoreType, number>> = {
  bronze: { bronze: 2, silver: 3, gold: 5, platinum: 0, diamond: 0, premium: 0 },
  silver: { bronze: 2, silver: 3, gold: 5, platinum: 8, diamond: 0, premium: 0 },
  gold: { bronze: 2, silver: 3, gold: 5, platinum: 8, diamond: 12, premium: 0 },
  platinum: { bronze: 2, silver: 3, gold: 5, platinum: 8, diamond: 12, premium: 15 },
  diamond: { bronze: 2, silver: 3, gold: 5, platinum: 8, diamond: 12, premium: 15 },
  premium: { bronze: 2, silver: 3, gold: 5, platinum: 8, diamond: 12, premium: 20 },
};

// Store Configuration - 6 STORES
// Bronze: 60$ → 2$/day
// Silver: 170$ → 6$/day
// Gold: 300$ → 10$/day
// Platinum: 500$ → 15$/day
// Diamond: 750$ → 25$/day
// Premium: 1000$ → 35$/day
export const STORES: Store[] = [
  {
    id: 'store-1',
    type: 'bronze',
    name: 'Bronze Store',
    nameAr: 'متجر البرونز',
    price: 60,
    dailyProfit: 2,
    description: 'متجر البرونز - المستوى الأول',
    color: '#CD7F32',
    isLocked: false,
  },
  {
    id: 'store-2',
    type: 'silver',
    name: 'Silver Store',
    nameAr: 'متجر الفضة',
    price: 170,
    dailyProfit: 6,
    description: 'متجر الفضة - المستوى الثاني',
    color: '#C0C0C0',
    isLocked: false,
  },
  {
    id: 'store-3',
    type: 'gold',
    name: 'Gold Store',
    nameAr: 'متجر الذهب',
    price: 300,
    dailyProfit: 10,
    description: 'متجر الذهب - المستوى الثالث',
    color: '#FFD700',
    isLocked: false,
  },
  {
    id: 'store-4',
    type: 'platinum',
    name: 'Platinum Store',
    nameAr: 'متجر البلاتين',
    price: 500,
    dailyProfit: 15,
    description: 'متجر البلاتين - المستوى الرابع',
    color: '#E5E4E2',
    isLocked: true,
  },
  {
    id: 'store-5',
    type: 'diamond',
    name: 'Diamond Store',
    nameAr: 'متجر الألماس',
    price: 750,
    dailyProfit: 25,
    description: 'متجر الألماس - المستوى الخامس',
    color: '#B9F2FF',
    isLocked: true,
  },
  {
    id: 'store-6',
    type: 'premium',
    name: 'Premium Store',
    nameAr: 'متجر البرميوم',
    price: 1000,
    dailyProfit: 35,
    description: 'متجر البرميوم - المستوى الأعلى',
    color: '#9B30FF',
    isLocked: true,
  },
];

// Tasks Configuration - MINIMAL REWARDS
export const TASKS: Task[] = [
  {
    id: 'daily-login',
    title: 'Daily Login',
    titleAr: 'تسجيل الدخول اليومي',
    description: 'Login to your account daily',
    descriptionAr: 'سجل دخولك يومياً',
    reward: 0.10,
    type: 'daily',
    icon: '👋',
  },
  {
    id: 'share-link',
    title: 'Share Referral Link',
    titleAr: 'شارك رابط الدعوة',
    description: 'Share your referral link with friends',
    descriptionAr: 'شارك رابط الدعوة مع أصدقائك',
    reward: 0.25,
    type: 'special',
    icon: '🔗',
  },
  {
    id: 'first-deposit',
    title: 'First Deposit',
    titleAr: 'أول شحن',
    description: 'Make your first deposit',
    descriptionAr: 'قم بشحن رصيدك لأول مرة',
    reward: 0.50,
    type: 'special',
    icon: '💰',
  },
  {
    id: 'first-investment',
    title: 'First Investment',
    titleAr: 'أول استثمار',
    description: 'Make your first investment',
    descriptionAr: 'قم بأول استثمار',
    reward: 0.50,
    type: 'special',
    icon: '📈',
  },
];

// Products for Rewards (disappear after 15 minutes)
export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Premium Cap',
    nameAr: 'قبعة فاخرة',
    description: 'High quality premium cap',
    descriptionAr: 'قبعة فاخرة عالية الجودة',
    image: '/products/cap.png',
    pointsRequired: 100,
    stock: 50,
  },
  {
    id: 'prod-2',
    name: 'Designer Socks',
    nameAr: 'جوارب فاخرة',
    description: 'Comfortable designer socks',
    descriptionAr: 'جوارب مريحة designers',
    image: '/products/socks.png',
    pointsRequired: 80,
    stock: 100,
  },
  {
    id: 'prod-3',
    name: 'Quality T-Shirt',
    nameAr: 'قميص جودة',
    description: 'Premium quality t-shirt',
    descriptionAr: 'قميص بجودة عالية',
    image: '/products/tshirt.png',
    pointsRequired: 150,
    stock: 30,
  },
  {
    id: 'prod-4',
    name: 'Sport Shorts',
    nameAr: 'شورت رياضي',
    description: 'Comfortable sport shorts',
    descriptionAr: 'شورت رياضي مريح',
    image: '/products/shorts.png',
    pointsRequired: 120,
    stock: 40,
  },
];

// Machines Configuration - Expanded with more categories
export const MACHINES: Machine[] = [
  // Razor Machines
  {
    id: 'machine-1',
    name: 'Basic Razor Machine',
    nameAr: 'آلة حلاقة أساسية',
    category: 'razor',
    categoryAr: 'آلات الحلاقة',
    price: 20,
    dailyProfit: 0.75,
    description: 'آلة حلاقة أساسية للاستخدام اليومي',
    features: ['سهلة الاستخدام', 'آمنة', 'مثالية للمبتدئين'],
  },
  {
    id: 'machine-2',
    name: 'Professional Razor',
    nameAr: 'آلة حلاقة احترافية',
    category: 'razor',
    categoryAr: 'آلات الحلاقة',
    price: 35,
    dailyProfit: 1,
    description: 'آلة حلاقة احترافية بجودة عالية',
    features: ['دقة عالية', 'شفرات متينة', 'نتائج احترافية'],
  },
  {
    id: 'machine-3',
    name: 'Advanced Razor Pro',
    nameAr: 'آلة حلاقة متقدمة برو',
    category: 'razor',
    categoryAr: 'آلات الحلاقة',
    price: 50,
    dailyProfit: 1.5,
    description: 'آلة حلاقة متطورة مع تقنية متقدمة',
    features: ['تقنية متطورة', 'شفرات ذهب', 'ضمان سنتين'],
  },
  {
    id: 'machine-4',
    name: 'Premium Razor Elite',
    nameAr: 'آلة حلاقة بريميوم إيليت',
    category: 'razor',
    categoryAr: 'آلات الحلاقة',
    price: 75,
    dailyProfit: 2.5,
    description: 'آلة حلاقة elite للمحترفين',
    features: ['أفضل جودة', 'تطبيق احترافي', 'دعم فني'],
  },
  // Grass Cutting Machines
  {
    id: 'machine-5',
    name: 'Basic Grass Cutter',
    nameAr: 'جزازة عشب أساسية',
    category: 'grass',
    categoryAr: 'جزازات العشب',
    price: 30,
    dailyProfit: 1,
    description: 'جزازة عشب للاستخدام المنزلي',
    features: ['صغيرة ومحمولة', 'سهلة التشغيل', 'اقتصادية'],
  },
  {
    id: 'machine-6',
    name: 'Garden Pro Cutter',
    nameAr: 'جزازة حديقة برو',
    category: 'grass',
    categoryAr: 'جزازات العشب',
    price: 60,
    dailyProfit: 2,
    description: 'جزازة متوسطة للحدائق',
    features: ['قوية', 'متعددة السرعات', 'خفيفة الوزن'],
  },
  {
    id: 'machine-7',
    name: 'Professional Lawn Mower',
    nameAr: 'جزازة مسطحات احترافية',
    category: 'grass',
    categoryAr: 'جزازات العشب',
    price: 100,
    dailyProfit: 4,
    description: 'جزازة احترافية للمساحات الكبيرة',
    features: ['عالية القوة', 'عمر طويل', 'كفاءة عالية'],
  },
  {
    id: 'machine-8',
    name: 'Elite Garden Master',
    nameAr: ' господин الحديقة إيليت',
    category: 'grass',
    categoryAr: 'جزازات العشب',
    price: 150,
    dailyProfit: 6,
    description: 'أفضل جزازة للمحترفين',
    features: ['تقنية متطورة', 'تطبيق شامل', 'دعم 24/7'],
  },
  // Cleaning Machines
  {
    id: 'machine-9',
    name: 'Mini Cleaner',
    nameAr: 'منظف صغير',
    category: 'cleaning',
    categoryAr: 'آلات التنظيف',
    price: 25,
    dailyProfit: 0.8,
    description: 'منظف صغير للبقع الخفيفة',
    features: ['محمول', 'صغير الحجم', 'سهل الاستخدام'],
  },
  {
    id: 'machine-10',
    name: 'Power Washer',
    nameAr: 'غسالة ضغط',
    category: 'cleaning',
    categoryAr: 'آلات التنظيف',
    price: 55,
    dailyProfit: 2,
    description: 'غسالة ضغط للمركبات والمسطحات',
    features: ['ضغط عالي', 'توفير المياه', 'متعددة الاستخدامات'],
  },
  {
    id: 'machine-11',
    name: 'Industrial Cleaner Pro',
    nameAr: 'منظف صناعي برو',
    category: 'cleaning',
    categoryAr: 'آلات التنظيف',
    price: 90,
    dailyProfit: 3.5,
    description: 'منظف صناعي للاستخدام المكثف',
    features: ['قوة فائقة', 'سعة كبيرة', 'تطبيق احترافي'],
  },
  // Construction Machines
  {
    id: 'machine-12',
    name: 'Mini Drill',
    nameAr: 'مثقاب صغير',
    category: 'construction',
    categoryAr: 'آلات البناء',
    price: 40,
    dailyProfit: 1.5,
    description: 'مثقاب صغير للأعمال الخفيفة',
    features: ['خفيف الوزن', 'دقة عالية', 'مثالي للمنزل'],
  },
  {
    id: 'machine-13',
    name: 'Power Drill Pro',
    nameAr: 'مثقاب كهربائي برو',
    category: 'construction',
    categoryAr: 'آلات البناء',
    price: 70,
    dailyProfit: 2.5,
    description: 'مثقاب كهربائي للاستخدام الاحترافي',
    features: ['قوة عالية', 'تعدد السرعات', 'شفرات متنوعة'],
  },
  {
    id: 'machine-14',
    name: 'Heavy Duty Drill',
    nameAr: 'مثقاب ثقيل',
    category: 'construction',
    categoryAr: 'آلات البناء',
    price: 120,
    dailyProfit: 5,
    description: 'مثقاب للاستخدام الصناعي الثقيل',
    features: ['قوة قص عالية', 'عمر طويل', 'تطبيق احترافي'],
  },
];

// Admin Configuration
export const ADMIN_CONFIG = {
  id: '1001',
  phone: '0766923342',
  password: '10291029',
  referralCode: '1001',
};

// Aptos Wallet Address
export const APTOS_WALLET = '0x52c460b9d0bff705767d7e45f0401f06ef72032917f0da7420cbe334c2ad6cf0';

// Machine Categories for display
export const MACHINE_CATEGORIES = [
  { id: 'razor', name: 'Razor Machines', nameAr: 'آلات الحلاقة', icon: '✂️' },
  { id: 'grass', name: 'Grass Cutters', nameAr: 'جزازات العشب', icon: '🌿' },
  { id: 'cleaning', name: 'Cleaning Machines', nameAr: 'آلات التنظيف', icon: '🧹' },
  { id: 'construction', name: 'Construction Tools', nameAr: 'آلات البناء', icon: '🔨' },
];