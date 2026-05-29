import React from 'react';
import { useApp } from '../context/AppContext';
import { STORES } from '../types';

const ReferralSection: React.FC = () => {
  const { currentUser, getReferrals, calculateReferralEarnings, getReferralEarningsByStore, users } = useApp();

  if (!currentUser) return null;

  const referrals = getReferrals(currentUser.id);
  const totalEarnings = calculateReferralEarnings(currentUser.id);
  const earningsByStore = getReferralEarningsByStore(currentUser.id);

  const referralLink = `${window.location.origin}/register?ref=${currentUser.referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(referralLink);
    alert('تم نسخ الرابط!');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">نظام الإحالة</h2>

      {/* Your Referral Code */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-6 mb-6 text-white">
        <h3 className="text-lg font-semibold mb-4">كود الدعوة الخاص بك</h3>
        <div className="flex items-center gap-4">
          <code className="flex-1 bg-white/20 rounded-lg px-6 py-3 text-2xl font-bold text-center">
            {currentUser.referralCode}
          </code>
          <button
            onClick={() => navigator.clipboard.writeText(currentUser.referralCode)}
            className="bg-white/20 hover:bg-white/30 px-4 py-3 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Referral Link */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">رابط الدعوة</h3>
        <div className="flex items-center gap-4">
          <input
            type="text"
            value={referralLink}
            readOnly
            className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm text-gray-600"
          />
          <button
            onClick={copyToClipboard}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            نسخ الرابط
          </button>
        </div>
        <p className="text-sm text-gray-500 mt-3">
          شارك هذا الرابط مع أصدقائك. كل شخص يسجل عبر هذا الرابط يصبح تحت إشارتك مباشرة.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">👥</span>
            </div>
            <div>
              <p className="text-sm text-gray-500">عدد المدعوين</p>
              <p className="text-2xl font-bold text-gray-800">{referrals.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">💰</span>
            </div>
            <div>
              <p className="text-sm text-gray-500">إجمالي الأرباح</p>
              <p className="text-2xl font-bold text-emerald-600">{totalEarnings.toFixed(2)} $</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">🏪</span>
            </div>
            <div>
              <p className="text-sm text-gray-500">نوع متجرك</p>
              <p className="text-lg font-bold text-gray-800">
                {currentUser.storeType
                  ? STORES.find(s => s.type === currentUser.storeType)?.nameAr
                  : 'غير مشترك'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Earnings by Store Type */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">الأرباح حسب نوع المتجر</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🥉</span>
              <span className="font-medium text-gray-700">متجر البرونز</span>
            </div>
            <span className="font-bold text-amber-600">+{earningsByStore.bronze || 0} $</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🥇</span>
              <span className="font-medium text-gray-700">متجر الذهب</span>
            </div>
            <span className="font-bold text-yellow-600">+{earningsByStore.gold || 0} $</span>
          </div>
          {currentUser.storeType !== 'bronze' && currentUser.storeType !== 'gold' && (
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-2xl">💎</span>
                <span className="font-medium text-gray-700">متجر البلاتين</span>
              </div>
              <span className="font-bold text-gray-600">+{earningsByStore.platinum || 0} $</span>
            </div>
          )}
          {currentUser.storeType === 'premium' && (
            <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-3">
                <span className="text-2xl">👑</span>
                <span className="font-medium text-gray-700">متجر البرميوم</span>
              </div>
              <span className="font-bold text-purple-600">+{earningsByStore.premium || 0} $</span>
            </div>
          )}
        </div>
      </div>

      {/* Referrals List */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">المدعون</h3>
        </div>
        {referrals.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <span className="text-6xl mb-4 block">👥</span>
            <p>لم تدعُ أي شخص بعد</p>
            <p className="text-sm mt-2">شارك رابط الدعوة مع أصدقائك واربح!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {referrals.map((referral) => (
              <div key={referral.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                    <span>👤</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{referral.phone}</p>
                    <p className="text-sm text-gray-500">
                      {referral.storeType
                        ? STORES.find(s => s.type === referral.storeType)?.nameAr
                        : 'غير مشترك'}
                    </p>
                  </div>
                </div>
                <div className="text-left">
                  <p className="text-sm text-gray-500">كود: {referral.referralCode}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Referral Tree */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mt-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">شجرة الإحالة</h3>
        <div className="flex flex-col items-center">
          <div className="bg-emerald-100 rounded-full px-6 py-3 border-2 border-emerald-500">
            <span className="font-bold text-emerald-700">أنت ({currentUser.referralCode})</span>
          </div>
          {referrals.length > 0 && (
            <>
              <div className="w-0.5 h-6 bg-gray-300"></div>
              <div className="flex gap-4 flex-wrap justify-center">
                {referrals.map((referral) => (
                  <div key={referral.id} className="flex flex-col items-center">
                    <div className="w-0.5 h-6 bg-gray-300"></div>
                    <div className="bg-blue-100 rounded-full px-4 py-2 border-2 border-blue-400">
                      <span className="font-medium text-blue-700">{referral.referralCode}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          {referrals.length === 0 && (
            <p className="text-gray-400 mt-4">لا يوجد مدعون بعد</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReferralSection;