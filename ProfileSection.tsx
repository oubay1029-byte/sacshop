import React from 'react';
import { useApp } from '../context/AppContext';
import { STORES } from '../types';

const ProfileSection: React.FC = () => {
  const { currentUser, getReferrals } = useApp();

  if (!currentUser) return null;

  const referrals = getReferrals(currentUser.id);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">الملف الشخصي</h2>

      {/* Logo and Branding */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-2xl p-6 mb-6 text-white text-center">
        <div className="flex items-center justify-center gap-3 mb-2">
          <span className="text-4xl">🛒</span>
          <h1 className="text-3xl font-bold">SacShop</h1>
        </div>
        <p className="text-emerald-100 text-sm">منصة الاستثمار الذكية</p>
      </div>

      {/* User Info Card */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center">
            <span className="text-4xl">👤</span>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">{currentUser.phone}</h3>
            <p className="text-gray-500">المستخدم منذ: {new Date(currentUser.createdAt).toLocaleDateString('ar-DZ')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-emerald-50 rounded-xl p-4">
            <p className="text-sm text-gray-500 mb-1">الرصيد الحالي</p>
            <p className="text-3xl font-bold text-emerald-600">{currentUser.balance.toFixed(2)} $</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-gray-500 mb-1">كود الدعوة</p>
            <p className="text-2xl font-bold text-blue-600">{currentUser.referralCode}</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <p className="text-sm text-gray-500 mb-1">نوع المتجر</p>
            <p className="text-xl font-bold text-purple-600">
              {currentUser.storeType ? STORES.find(s => s.type === currentUser.storeType)?.nameAr : 'غير مشترك'}
            </p>
          </div>
          <div className="bg-orange-50 rounded-xl p-4">
            <p className="text-sm text-gray-500 mb-1">عدد الإحالات</p>
            <p className="text-3xl font-bold text-orange-600">{referrals.length}</p>
          </div>
        </div>
      </div>

      {/* Personal Info */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">المعلومات الشخصية</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-500">رقم الهاتف</span>
            <span className="font-medium text-gray-800">{currentUser.phone}</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-500">معرف المستخدم</span>
            <span className="font-medium text-gray-800 font-mono">{currentUser.id.substring(0, 12)}</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-500">كود الدعوة</span>
            <span className="font-medium text-emerald-600 font-mono">{currentUser.referralCode}</span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-gray-100">
            <span className="text-gray-500">تاريخ التسجيل</span>
            <span className="font-medium text-gray-800">{new Date(currentUser.createdAt).toLocaleDateString('ar-DZ')}</span>
          </div>
          <div className="flex items-center justify-between py-3">
            <span className="text-gray-500">صالح من</span>
            <span className="font-medium text-gray-800">
              {currentUser.referredBy || 'لا أحد'}
            </span>
          </div>
        </div>
      </div>

      {/* Partnership Info */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200">
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="text-center">
            <span className="text-3xl block mb-1">🛒</span>
            <p className="font-bold text-emerald-700">SacShop</p>
          </div>
          <div className="text-2xl text-gray-400">×</div>
          <div className="text-center">
            <span className="text-3xl block mb-1">🤖</span>
            <p className="font-bold text-blue-700">MiniMax</p>
          </div>
        </div>
        <p className="text-center text-sm text-amber-800 font-medium">
          شراكة استراتيجية بين SacShop و MiniMax
        </p>
        <p className="text-center text-xs text-amber-600 mt-2">
          لتطوير والأعمال الحية لتهدف لمستقبل واعد في الاستثمار في الذكاء الاصطناعي
        </p>
      </div>
    </div>
  );
};

export default ProfileSection;