import React from 'react';
import { useApp } from '../context/AppContext';
import { STORES } from '../types';

const DashboardStats: React.FC = () => {
  const { currentUser, users, getReferrals, calculateReferralEarnings, investments } = useApp();

  if (!currentUser) return null;

  const referrals = getReferrals(currentUser.id);
  const referralEarnings = calculateReferralEarnings(currentUser.id);
  const approvedInvestments = investments.filter(
    (i) => i.userId === currentUser.id && i.status === 'approved'
  );

  const storeType = currentUser.storeType;
  const currentStore = storeType ? STORES.find((s) => s.type === storeType) : null;

  const stats = [
    {
      label: 'الرصيد الحالي',
      value: `${currentUser.balance.toFixed(2)} $`,
      icon: '💰',
      color: 'from-emerald-500 to-emerald-600',
    },
    {
      label: 'إجمالي أرباح الإحالة',
      value: `${referralEarnings.toFixed(2)} $`,
      icon: '🎁',
      color: 'from-blue-500 to-blue-600',
    },
    {
      label: 'عدد المدعوين',
      value: referrals.length.toString(),
      icon: '👥',
      color: 'from-purple-500 to-purple-600',
    },
    {
      label: 'الاستثمارات النشطة',
      value: approvedInvestments.length.toString(),
      icon: '📈',
      color: 'from-orange-500 to-orange-600',
    },
  ];

  return (
    <div>
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-6 mb-6 text-white">
        <h2 className="text-2xl font-bold mb-2">مرحباً بك، {currentUser.phone}!</h2>
        <p className="text-emerald-100">
          {currentStore
            ? `أنت مشترك في ${currentStore.nameAr}`
            : 'لم تقم بشراء أي متجر بعد'}
        </p>
        {currentStore && (
          <div className="mt-4 flex items-center gap-4">
            <div className="bg-white/20 rounded-lg px-4 py-2">
              <p className="text-sm text-emerald-100">الأرباح اليومية</p>
              <p className="text-xl font-bold">+{currentStore.dailyProfit} $</p>
            </div>
            <div className="bg-white/20 rounded-lg px-4 py-2">
              <p className="text-sm text-emerald-100">نوع المتجر</p>
              <p className="text-xl font-bold">{currentStore.nameAr}</p>
            </div>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div
            key={index}
            className={`bg-gradient-to-br ${stat.color} rounded-2xl p-6 text-white shadow-lg`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <span className="text-4xl">{stat.icon}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4">إجراءات سريعة</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">💳</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">إضافة رصيد</h4>
                <p className="text-sm text-gray-500">اشحن رصيدك للاستثمار</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">🏪</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">شراء متجر</h4>
                <p className="text-sm text-gray-500">اختر المتجر المناسب لك</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">دعوة أصدقاء</h4>
                <p className="text-sm text-gray-500">شارك رابط الدعوة واربح</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4">النشاط الأخير</h3>
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-6 text-center text-gray-500">
            <p>لا يوجد نشاط حديث</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardStats;