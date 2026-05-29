import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { STORES } from '../types';

// Product images from external sources
const PRODUCT_IMAGES: Record<string, string> = {
  headphones: 'https://m.media-amazon.com/images/I/51z+P3WnPlL._AC_UF1000,1000_QL80_.jpg',
  smartwatch: 'https://image-us.samsung.com/us/galaxy-watch-ultra/buy-spa/gallery-images/Galaxy-Watch-Ultra_Main-Product-KV_2P-Gallery-800x600.jpg?$product-details-jpg$',
  speaker: 'https://www.brandsmartusa.com/syndigo/images/product/large/225a2b3f-7982-46fd-80e3-fc91ebdf21f3.webp',
  sunglasses: 'https://cherrydeck-blog.b-cdn.net/blog/wp-content/uploads/2023/06/unknown_312070919_806523920660310_6127731598320310709_n.jpg',
  laptop: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop',
  phone: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&h=300&fit=crop',
  camera: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&h=300&fit=crop',
  tablet: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop',
  earbuds: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&h=300&fit=crop',
  console: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400&h=300&fit=crop',
  watch: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop',
  bag: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop',
};

interface DailyProduct {
  id: string;
  name: string;
  nameAr: string;
  image: string;
  reward: number;
  isAvailable: boolean;
}

// Generate 5 random products daily at 13:00
const generateDailyProducts = (dailyProfit: number): DailyProduct[] => {
  const taskReward = dailyProfit / 5;

  const allProducts: DailyProduct[] = [
    { id: 'p1', name: 'Wireless Headphones', nameAr: 'سماعات لاسلكية', image: PRODUCT_IMAGES.headphones, reward: taskReward, isAvailable: true },
    { id: 'p2', name: 'Smart Watch', nameAr: 'ساعة ذكية', image: PRODUCT_IMAGES.smartwatch, reward: taskReward, isAvailable: true },
    { id: 'p3', name: 'Bluetooth Speaker', nameAr: 'مكبر صوت', image: PRODUCT_IMAGES.speaker, reward: taskReward, isAvailable: true },
    { id: 'p4', name: 'Sunglasses', nameAr: 'نظارات شمسية', image: PRODUCT_IMAGES.sunglasses, reward: taskReward, isAvailable: true },
    { id: 'p5', name: 'Gaming Laptop', nameAr: 'لابتوب ألعاب', image: PRODUCT_IMAGES.laptop, reward: taskReward, isAvailable: true },
    { id: 'p6', name: 'Smartphone', nameAr: 'هاتف ذكي', image: PRODUCT_IMAGES.phone, reward: taskReward, isAvailable: true },
    { id: 'p7', name: 'Digital Camera', nameAr: 'كاميرا رقمية', image: PRODUCT_IMAGES.camera, reward: taskReward, isAvailable: true },
    { id: 'p8', name: 'Tablet', nameAr: 'جهاز لوحي', image: PRODUCT_IMAGES.tablet, reward: taskReward, isAvailable: true },
    { id: 'p9', name: 'Wireless Earbuds', nameAr: 'سماعات لاسلكية صغيرة', image: PRODUCT_IMAGES.earbuds, reward: taskReward, isAvailable: true },
    { id: 'p10', name: 'Gaming Console', nameAr: 'جهاز ألعاب', image: PRODUCT_IMAGES.console, reward: taskReward, isAvailable: true },
    { id: 'p11', name: 'Classic Watch', nameAr: 'ساعة كلاسيكية', image: PRODUCT_IMAGES.watch, reward: taskReward, isAvailable: true },
    { id: 'p12', name: 'Travel Bag', nameAr: 'حقيبة سفر', image: PRODUCT_IMAGES.bag, reward: taskReward, isAvailable: true },
  ];

  // Shuffle and pick 5 products
  const shuffled = allProducts.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 5);
};

const ProductTasksSection: React.FC = () => {
  const { currentUser, updateUser, getReferrals } = useApp();
  const [dailyProducts, setDailyProducts] = useState<DailyProduct[]>([]);
  const [sentProducts, setSentProducts] = useState<string[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [lastRefreshDate, setLastRefreshDate] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [rewardEarned, setRewardEarned] = useState(0);

  // Get store info
  const userStore = currentUser?.storeType
    ? STORES.find(s => s.type === currentUser.storeType)
    : null;

  const dailyProfit = userStore?.dailyProfit || 0;
  const taskReward = dailyProfit / 5;
  const maxDailyEarnings = dailyProfit;

  // Check if it's a new day (refresh at 13:00)
  useEffect(() => {
    const checkAndRefreshProducts = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const today = now.toDateString();

      // Refresh products if it's 13:00 or later and new day
      if (currentHour >= 13 || lastRefreshDate !== today) {
        const newProducts = generateDailyProducts(dailyProfit);
        setDailyProducts(newProducts);
        setLastRefreshDate(today);
        setSentProducts([]);

        // Save to localStorage
        const stored = JSON.parse(localStorage.getItem('sacshop_daily_products') || '{}');
        if (stored.date !== today) {
          localStorage.setItem('sacshop_daily_products', JSON.stringify({
            date: today,
            products: newProducts,
            sent: []
          }));
        }
      }
    };

    // Initial check
    checkAndRefreshProducts();

    // Check every minute
    const interval = setInterval(checkAndRefreshProducts, 60000);
    return () => clearInterval(interval);
  }, [lastRefreshDate, dailyProfit]);

  // Load saved products from localStorage
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('sacshop_daily_products') || '{}');
    if (stored.products && stored.products.length > 0) {
      const today = new Date().toDateString();
      if (stored.date === today) {
        setDailyProducts(stored.products);
        setSentProducts(stored.sent || []);
      } else {
        // New day, generate new products
        const newProducts = generateDailyProducts(dailyProfit);
        setDailyProducts(newProducts);
        setSentProducts([]);
      }
    } else {
      // First load, generate products
      const newProducts = generateDailyProducts(dailyProfit);
      setDailyProducts(newProducts);
    }
  }, [dailyProfit]);

  // Calculate today's earnings from tasks
  const todayEarnings = sentProducts.length * taskReward;
  const remainingEarnings = Math.max(0, maxDailyEarnings - todayEarnings);

  // Handle sending product
  const handleSendProduct = useCallback((productId: string) => {
    if (sentProducts.includes(productId) || isProcessing) return;
    if (!currentUser?.storeType) {
      alert('يجب شراء متجر أولاً لتتمكن من تنفيذ المهام');
      return;
    }

    // Check daily limit
    if (todayEarnings >= maxDailyEarnings) {
      alert(`已达到每日任务收益上限 (${maxDailyEarnings.toFixed(2)}$). \n明天 13:00 后刷新`);
      return;
    }

    setIsProcessing(true);

    // Calculate referral bonus
    const referrals = getReferrals(currentUser.id || '');
    const referralCount = referrals.length;

    // Referral bonus: 0.05$ per referral (doesn't count toward daily limit)
    const referralBonus = referralCount * 0.05;
    const totalReward = taskReward + referralBonus;

    // Update user's balance directly without reload
    const users = JSON.parse(localStorage.getItem('sacshop_users') || '[]');
    const userIndex = users.findIndex((u: any) => u.id === currentUser?.id);
    if (userIndex !== -1) {
      users[userIndex].balance += totalReward;
      localStorage.setItem('sacshop_users', JSON.stringify(users));

      // Update AppContext
      updateUser(currentUser!.id, { balance: users[userIndex].balance });
    }

    // Mark product as sent
    const newSentProducts = [...sentProducts, productId];
    setSentProducts(newSentProducts);
    setRewardEarned(totalReward);

    // Update localStorage
    const today = new Date().toDateString();
    localStorage.setItem('sacshop_daily_products', JSON.stringify({
      date: today,
      products: dailyProducts,
      sent: newSentProducts
    }));

    // Show success message
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      setIsProcessing(false);
    }, 2000);
  }, [sentProducts, isProcessing, currentUser, getReferrals, taskReward, todayEarnings, maxDailyEarnings, updateUser, dailyProducts]);

  // Get current time
  const now = new Date();
  const currentHour = now.getHours();
  const isAvailable = currentHour >= 13;

  // Show message if no store
  if (!currentUser) return null;

  if (!currentUser.storeType) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-800">المهام اليومية</h2>

        <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-8 text-center">
          <span className="text-6xl mb-4 block">🏪</span>
          <h3 className="text-xl font-bold text-amber-800 mb-2">لا تملك متجراً</h3>
          <p className="text-amber-700">
            يجب شراء متجر أولاً لتتمكن من رؤية المهام اليومية
          </p>
          <p className="text-amber-600 mt-4 text-sm">
            اذهب إلى قسم "المتاجر" لشراء متجر
          </p>
        </div>
      </div>
    );
  }

  const totalSent = sentProducts.length;
  const allCompleted = totalSent === 5;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold">المهام اليومية</h3>
            <p className="text-amber-100 text-sm mt-1">
              {userStore?.nameAr} - {dailyProfit}$ يومياً
            </p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold">{totalSent}/5</p>
            <p className="text-amber-100 text-xs">مهمة مكتملة</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-amber-600/30 rounded-full h-3 mt-4">
          <div
            className="bg-white rounded-full h-3 transition-all duration-300"
            style={{ width: `${(totalSent / 5) * 100}%` }}
          />
        </div>

        {/* Time indicator */}
        <div className={`rounded-lg p-3 mt-4 ${isAvailable ? 'bg-green-500/20' : 'bg-amber-600/30'}`}>
          <div className="flex items-center gap-2">
            <span className="text-2xl">{isAvailable ? '✅' : '⏰'}</span>
            <div>
              {isAvailable ? (
                <p className="font-semibold">المهام متاحة الآن!</p>
              ) : (
                <p className="font-semibold">المهام تظهر الساعة 1:00 ظهراً</p>
              )}
              <p className="text-sm text-amber-200">
                {isAvailable
                  ? `${5 - totalSent} مهام متبقية`
                  : `الوقت الحالي: ${currentHour}:00 - انتظر حتى 1:00 مساءً`
                }
              </p>
            </div>
          </div>
        </div>

        {/* Daily Limit Info */}
        <div className="bg-white/10 rounded-lg p-3 mt-4">
          <div className="flex items-center justify-between">
            <span className="text-amber-100">الحد اليومي:</span>
            <span className="font-bold">{todayEarnings.toFixed(2)}$ / {maxDailyEarnings.toFixed(2)}$</span>
          </div>
          <p className="text-xs text-amber-200 mt-1">
            * أرباح الإحالة (0.05$/مدعو) لا تدخل ضمن هذا الحد
          </p>
        </div>
      </div>

      {/* All Completed Message */}
      {allCompleted && (
        <div className="bg-emerald-100 border-2 border-emerald-500 rounded-xl p-6 text-center">
          <span className="text-4xl mb-2 block">🎉</span>
          <p className="text-xl font-bold text-emerald-700">أحسنت! أكملت جميع المهام اليومية!</p>
          <p className="text-emerald-600 mt-2">
            ستحصل على {maxDailyEarnings.toFixed(2)}$ أرباح يومية من متجرك
          </p>
        </div>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dailyProducts.map((product) => {
          const isSent = sentProducts.includes(product.id);

          return (
            <div
              key={product.id}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all ${
                isSent ? 'opacity-60' : ''
              } ${isAvailable && !isSent ? 'ring-2 ring-emerald-400' : ''}`}
            >
              {/* Product Image */}
              <div className={`h-48 flex items-center justify-center overflow-hidden ${
                isSent ? 'bg-gray-100' : 'bg-gradient-to-br from-emerald-50 to-teal-50'
              }`}>
                <img
                  src={product.image}
                  alt={product.nameAr}
                  className={`w-full h-full object-cover ${isSent ? 'grayscale' : ''}`}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAwIiBoZWlnaHQ9IjMwMCIgdmlld0JveD0iMCAwIDIwMCAxNTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMTUwIiBmaWxsPSIjZmZmIj8+Cjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBkb21pbmFudC1iYXNlbGluZT0ibWlkZGxlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjMzMzIj5Qcm9kdWN0PC90ZXh0Pgo8L3N2Zz4=';
                  }}
                />
              </div>

              {/* Product Info */}
              <div className="p-4">
                <h4 className="font-bold text-gray-800 text-lg">{product.nameAr}</h4>
                <p className="text-sm text-gray-500 mb-3">{product.name}</p>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-gray-400">المكافأة:</span>
                  <div className="text-left">
                    <span className="font-bold text-emerald-600">+{taskReward.toFixed(2)}$</span>
                    {getReferrals(currentUser.id || '').length > 0 && (
                      <span className="text-xs text-amber-600 block">
                        +{getReferrals(currentUser.id || '').length * 0.05}$ إحالة
                      </span>
                    )}
                  </div>
                </div>

                {/* Send Button */}
                <button
                  onClick={() => handleSendProduct(product.id)}
                  disabled={isSent || !isAvailable || isProcessing || todayEarnings >= maxDailyEarnings}
                  className={`w-full py-3 rounded-xl font-semibold transition-all ${
                    isSent
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : !isAvailable
                      ? 'bg-amber-200 text-amber-600 cursor-not-allowed'
                      : todayEarnings >= maxDailyEarnings
                      ? 'bg-red-100 text-red-500 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {isSent
                    ? '✓ مكتمل'
                    : !isAvailable
                    ? '🔒 غير متاح'
                    : todayEarnings >= maxDailyEarnings
                    ? 'الحد اليومي reached'
                    : isProcessing
                    ? 'جاري المعالجة...'
                    : 'تنفيذ المهمة'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl">ℹ️</span>
          <div>
            <p className="font-semibold text-blue-800">كيف تعمل المهام؟</p>
            <ul className="text-sm text-blue-700 mt-2 space-y-1">
              <li>• تظهر 5 مهام يومياً الساعة 1:00 ظهراً</li>
              <li>• كل مهمة = {taskReward.toFixed(2)}$ (حسب متجرك)</li>
              <li>• الحد اليومي: {maxDailyEarnings.toFixed(2)}$ (5 مهام)</li>
              <li>• أرباح الإحالة (0.05$/مدعو) لا تدخل ضمن الحد</li>
              <li>• المهام تتجدد يومياً الساعة 1:00 مساءً</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Task Rewards by Store Type */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
        <h4 className="font-bold text-purple-800 mb-3">قيمة كل مهمة حسب المتجر:</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          <div className="bg-white rounded-lg p-2 text-center">
            <span className="text-amber-600 font-semibold">البرونز (2$/يوم)</span>
            <p className="text-purple-600">0.40$ لكل مهمة</p>
          </div>
          <div className="bg-white rounded-lg p-2 text-center">
            <span className="text-gray-500 font-semibold">الفضة (6$/يوم)</span>
            <p className="text-purple-600">1.20$ لكل مهمة</p>
          </div>
          <div className="bg-white rounded-lg p-2 text-center">
            <span className="text-yellow-600 font-semibold">الذهب (10$/يوم)</span>
            <p className="text-purple-600">2.00$ لكل مهمة</p>
          </div>
          <div className="bg-white rounded-lg p-2 text-center">
            <span className="text-gray-400 font-semibold">البلاتين (15$/يوم)</span>
            <p className="text-purple-600">3.00$ لكل مهمة</p>
          </div>
          <div className="bg-white rounded-lg p-2 text-center">
            <span className="text-cyan-400 font-semibold">الألماس (25$/يوم)</span>
            <p className="text-purple-600">5.00$ لكل مهمة</p>
          </div>
          <div className="bg-white rounded-lg p-2 text-center">
            <span className="text-purple-600 font-semibold">البرميوم (35$/يوم)</span>
            <p className="text-purple-600">7.00$ لكل مهمة</p>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {showSuccess && (
        <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 bg-emerald-600 text-white px-6 py-3 rounded-full shadow-lg z-50 animate-bounce">
          ✓ تم تنفيذ المهمة! +{rewardEarned.toFixed(2)}$
        </div>
      )}
    </div>
  );
};

export default ProductTasksSection;