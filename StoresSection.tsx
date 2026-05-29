import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STORES } from '../types';

const StoresSection: React.FC = () => {
  const { currentUser, updateUser, deductFromBalance } = useApp();

  if (!currentUser) return null;

  const currentStoreType = currentUser.storeType;

  const storeColors: Record<string, { bg: string; border: string; text: string }> = {
    bronze: { bg: 'bg-amber-100', border: 'border-amber-400', text: 'text-amber-700' },
    silver: { bg: 'bg-gray-200', border: 'border-gray-400', text: 'text-gray-600' },
    gold: { bg: 'bg-yellow-100', border: 'border-yellow-400', text: 'text-yellow-700' },
    platinum: { bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-600' },
    diamond: { bg: 'bg-cyan-100', border: 'border-cyan-400', text: 'text-cyan-700' },
    premium: { bg: 'bg-purple-100', border: 'border-purple-400', text: 'text-purple-700' },
  };

  const handleBuyStore = (storeType: string, price: number) => {
    if (!currentUser) return;

    // Check if store is locked
    const store = STORES.find(s => s.type === storeType);
    if (store?.isLocked) {
      alert('هذا المتجر مغلق حالياً. سيتم فتحه قريباً.');
      return;
    }

    // Check balance
    if (currentUser.balance < price) {
      alert('الرصيد غير كافي. يرجى شحن الرصيد أولاً.');
      return;
    }

    const confirmed = confirm(`هل أنت متأكد من شراء ${STORES.find(s => s.type === storeType)?.nameAr} بـ ${price} $؟\n\nسيتم:\n✓ خصم ${price}$ من رصيدك فوراً\n✓ تفعيل المتجر مباشرة\n✓ فتح المهام اليومية الخاصة بالمتجر`);

    if (confirmed) {
      // Deduct balance
      const deducted = deductFromBalance(currentUser.id, price);

      if (deducted) {
        // Update user's store type
        updateUser(currentUser.id, {
          storeType: storeType as any,
          completedTasks: [], // Reset tasks for new store
          lastTaskDate: null,
        });

        alert(`🎉 تم شراء المتجر بنجاح!\n\nتم خصم ${price}$ من رصيدك\nالمتجر مفعل الآن\nالمهام اليومية متاحة`);

        // Reload to update UI
        window.location.reload();
      } else {
        alert('حدث خطأ أثناء الخصم. يرجى المحاولة مرة أخرى.');
      }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">المتاجر المتاحة</h2>

      {/* Current Store Status */}
      {currentStoreType && (
        <div className={`${storeColors[currentStoreType]?.bg || 'bg-gray-100'} ${storeColors[currentStoreType]?.border || 'border-gray-400'} border-2 rounded-xl p-6`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold text-gray-800">
                {STORES.find(s => s.type === currentStoreType)?.nameAr}
              </h3>
              <p className="text-gray-600 mt-2">أنت مشترك حالياً في هذا المتجر</p>
            </div>
            <div className="text-center">
              <p className={`text-3xl font-bold ${storeColors[currentStoreType]?.text || 'text-gray-700'}`}>
                {STORES.find(s => s.type === currentStoreType)?.dailyProfit} $
              </p>
              <p className="text-sm text-gray-500">الأرباح اليومية</p>
            </div>
          </div>
        </div>
      )}

      {/* Store not purchased message */}
      {!currentStoreType && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 text-center">
          <span className="text-4xl mb-2 block">🏪</span>
          <p className="text-lg font-semibold text-blue-800">لم تشترِ متجراً بعد</p>
          <p className="text-blue-600 mt-2">اختر أحد المتاجر أدناه للبدء</p>
        </div>
      )}

      {/* Stores Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {STORES.map((store) => {
          const colors = storeColors[store.type] || { bg: 'bg-gray-100', border: 'border-gray-300', text: 'text-gray-700' };
          const isPurchased = currentStoreType === store.type;
          const isLocked = store.isLocked === true;

          return (
            <div
              key={store.id}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden transition-all hover:shadow-xl ${
                isPurchased ? 'ring-4 ring-emerald-500' : ''
              } ${isLocked ? 'opacity-75' : ''}`}
            >
              {/* Store Header */}
              <div className={`${colors.bg} ${colors.border} border-b-2 p-6 relative`}>
                {isLocked && (
                  <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                    🔒 VIP
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className={`text-xl font-bold ${colors.text}`}>{store.nameAr}</h3>
                    <p className="text-gray-600 mt-1 text-sm">{store.description}</p>
                  </div>
                  <div className={`w-14 h-14 rounded-full ${colors.bg} flex items-center justify-center border-2 ${colors.border}`}>
                    <span className="text-2xl font-bold">{store.type[0].toUpperCase()}</span>
                  </div>
                </div>
              </div>

              {/* Store Info */}
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-emerald-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-500 mb-1">السعر</p>
                    <p className="text-2xl font-bold text-emerald-600">{store.price} $</p>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-500 mb-1">الأرباح اليومية</p>
                    <p className="text-2xl font-bold text-blue-600">+{store.dailyProfit} $</p>
                  </div>
                </div>

                {/* Daily Tasks Info */}
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-600">المهام اليومية:</span>
                    <span className="font-semibold text-emerald-600">5 مهام</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">قيمة كل مهمة:</span>
                    <span className="font-semibold text-emerald-600">{(store.dailyProfit / 5).toFixed(2)} $</span>
                  </div>
                </div>

                {/* Referral Earnings */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-700 mb-3">أرباح الإحالة</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">دعوة لمتجر البرونز:</span>
                      <span className="font-semibold text-amber-600">+2 $</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">دعوة لمتجر الفضة:</span>
                      <span className="font-semibold text-gray-500">+3 $</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">دعوة لمتجر الذهب:</span>
                      <span className="font-semibold text-yellow-600">+5 $</span>
                    </div>
                    {(store.type === 'platinum' || store.type === 'diamond' || store.type === 'premium') && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">دعوة لمتجر البلاتين:</span>
                          <span className="font-semibold text-slate-600">+8 $</span>
                        </div>
                      </>
                    )}
                    {(store.type === 'diamond' || store.type === 'premium') && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">دعوة لمتجر الألماس:</span>
                          <span className="font-semibold text-cyan-600">+12 $</span>
                        </div>
                      </>
                    )}
                    {store.type === 'premium' && (
                      <>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-600">دعوة لمتجر البرميوم:</span>
                          <span className="font-semibold text-purple-600">+15 $</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => handleBuyStore(store.type, store.price)}
                  disabled={isPurchased || isLocked || currentUser.balance < store.price}
                  className={`w-full mt-4 py-3 rounded-xl font-semibold transition-colors ${
                    isPurchased
                      ? 'bg-emerald-500 text-white cursor-default'
                      : isLocked
                      ? 'bg-red-100 text-red-500 cursor-not-allowed'
                      : currentUser.balance < store.price
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {isPurchased
                    ? '✓ مُفعل'
                    : isLocked
                    ? '🔒 متجر VIP (مغلق)'
                    : currentUser.balance < store.price
                    ? 'الرصيد غير كافي'
                    : 'شراء المتجر'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StoresSection;