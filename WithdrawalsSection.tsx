import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const WithdrawalsSection: React.FC = () => {
  const { currentUser, withdrawals, addWithdrawal } = useApp();
  const [amount, setAmount] = useState('');
  const [aptosId, setAptosId] = useState('');
  const [showModal, setShowModal] = useState(false);

  if (!currentUser) return null;

  const userWithdrawals = withdrawals.filter(w => w.userId === currentUser.id);

  const handleWithdraw = () => {
    const amountNum = parseFloat(amount);

    if (!aptosId.trim()) {
      alert('يرجى إدخال معرف Aptos (المحفظة)');
      return;
    }

    if (isNaN(amountNum) || amountNum <= 0) {
      alert('يرجى إدخال مبلغ صحيح');
      return;
    }

    if (amountNum < 10) {
      alert('الحد الأدنى للسحب هو 10 $');
      return;
    }

    if (amountNum > currentUser.balance) {
      alert('الرصيد غير كافي');
      return;
    }

    const success = addWithdrawal(currentUser.id, amountNum, aptosId);
    if (success) {
      setAmount('');
      setAptosId('');
      setShowModal(false);
      alert('تم إرسال طلب السحب بنجاح. في انتظار موافقة المدير.');
    } else {
      alert('حدث خطأ أثناء إنشاء طلب السحب');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">السحب</h2>

      {/* Current Balance */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white">
        <div className="text-center">
          <p className="text-blue-200 mb-2">الرصيد المتاح للسحب</p>
          <p className="text-5xl font-bold">{currentUser.balance.toFixed(2)} $</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          disabled={currentUser.balance < 10}
          className={`w-full mt-6 font-semibold py-4 rounded-xl transition-colors ${
            currentUser.balance >= 10
              ? 'bg-white text-blue-600 hover:bg-blue-50'
              : 'bg-gray-400 text-gray-200 cursor-not-allowed'
          }`}
        >
          طلب سحب
        </button>
      </div>

      {/* Withdrawal Rules */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">شروط السحب</h3>
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-gray-700">
            <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>الحد الأدنى للسحب: 10 $</span>
          </div>
          <div className="flex items-center gap-3 text-gray-700">
            <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>الرسوم: 5%</span>
          </div>
          <div className="flex items-center gap-3 text-gray-700">
            <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>وقت المعالجة: 24-48 ساعة</span>
          </div>
          <div className="flex items-center gap-3 text-gray-700">
            <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span>الدفع عبر شبكة Aptos</span>
          </div>
        </div>
      </div>

      {/* Withdrawal History */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">سجل السحوبات</h3>
        </div>
        {userWithdrawals.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <span className="text-6xl mb-4 block">🏧</span>
            <p>لا يوجد سحوبات سابقة</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {userWithdrawals.map((withdrawal) => (
              <div key={withdrawal.id} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-gray-800">
                      {withdrawal.amount} $
                      <span className="text-sm text-gray-500 mr-2">
                        (صافي: {(withdrawal.amount * 0.95).toFixed(2)} $)
                      </span>
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(withdrawal.createdAt).toLocaleDateString('ar-DZ')}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    withdrawal.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-700'
                      : withdrawal.status === 'rejected'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {withdrawal.status === 'approved' ? 'تمت الموافقة' :
                     withdrawal.status === 'rejected' ? 'مرفوض' : 'في الانتظار'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Withdrawal Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold text-gray-800 mb-6">طلب سحب</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  معرف Aptos (المحفظة) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={aptosId}
                  onChange={(e) => setAptosId(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="أدخل معرف محفظة Aptos"
                />
                <p className="text-xs text-gray-500 mt-1">مثال: 0x1234567890abcdef...</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  المبلغ ($) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  placeholder="أدخل المبلغ (الحد الأدنى 10$)"
                  min="10"
                  max={currentUser.balance}
                />
              </div>
              {amount && parseFloat(amount) >= 10 && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">المبلغ المطلوب:</span>
                    <span className="font-medium">{parseFloat(amount || '0').toFixed(2)} $</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">الرسوم (5%):</span>
                    <span className="font-medium text-red-500">-{(parseFloat(amount || '0') * 0.05).toFixed(2)} $</span>
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between items-center">
                    <span className="font-semibold text-gray-800">المبلغ الصافي:</span>
                    <span className="font-bold text-emerald-600">{(parseFloat(amount || '0') * 0.95).toFixed(2)} $</span>
                  </div>
                </div>
              )}
            </div>
            <div className="flex gap-4 mt-6">
              <button
                onClick={handleWithdraw}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                تأكيد الطلب
              </button>
              <button
                onClick={() => {
                  setShowModal(false);
                  setAmount('');
                  setAptosId('');
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 rounded-xl transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WithdrawalsSection;