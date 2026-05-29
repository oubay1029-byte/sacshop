import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { APTOS_WALLET } from '../types';

const BalanceSection: React.FC = () => {
  const { currentUser, balanceRequests, addBalanceRequest } = useApp();
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [depositType, setDepositType] = useState<'balance' | 'investment'>('balance');
  const [transactionHash, setTransactionHash] = useState('');
  const [paymentProof, setPaymentProof] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!currentUser) return null;

  const userBalanceRequests = balanceRequests.filter(r => r.userId === currentUser.id);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('حجم الصورة يجب أن يكون أقل من 5 ميجابايت');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDepositRequest = () => {
    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('يرجى إدخال مبلغ صحيح');
      return;
    }

    if (!transactionHash.trim()) {
      alert('يرجى إدخال رقم المعاملة (Transaction Hash) من OKX');
      return;
    }

    if (!paymentProof) {
      alert('يرجى إرفاق صورة إثبات الدفع من OKX');
      return;
    }

    const requestType = depositType === 'balance' ? 'شحن رصيد' : 'استثمار';
    const confirmed = confirm(
      `هل أنت متأكد من طلب ${requestType} بمبلغ ${amountNum} $؟\n\n` +
      `رقم المعاملة: ${transactionHash}\n\n` +
      `⚠️ ملاحظة: سيتم مراجعة طلبك من قبل المدير. لا يتم إضافة الرصيد إلا بعد التأكد من صحة الدفع.`
    );

    if (confirmed) {
      // Use Context function instead of direct localStorage manipulation
      addBalanceRequest(currentUser.id, amountNum, depositType, transactionHash.trim(), paymentProof);

      setAmount('');
      setTransactionHash('');
      setPaymentProof(null);
      setShowDepositModal(false);
      alert(`تم إرسال طلب ${requestType} بنجاح. في انتظار موافقة المدير.`);
    }
  };

  const copyWalletAddress = () => {
    navigator.clipboard.writeText(APTOS_WALLET);
    alert('تم نسخ عنوان المحفظة!');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">شحن الرصيد</h2>

      {/* Current Balance */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-2xl p-8 mb-6 text-white">
        <div className="text-center">
          <p className="text-emerald-200 mb-2">الرصيد الحالي</p>
          <p className="text-5xl font-bold">{currentUser.balance.toFixed(2)} $</p>
        </div>
        <button
          onClick={() => setShowDepositModal(true)}
          className="w-full mt-6 bg-white text-emerald-600 font-semibold py-4 rounded-xl hover:bg-emerald-50 transition-colors"
        >
          شحن الرصيد
        </button>
      </div>

      {/* Wallet Address */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-2 border-emerald-200">
        <div className="flex items-center gap-3 mb-4">
          <span className="text-3xl">💰</span>
          <div>
            <h3 className="text-lg font-semibold text-gray-800">عنوان المحفظة (Aptos)</h3>
            <p className="text-sm text-gray-500">للإيداع عبر OKX</p>
          </div>
        </div>
        <div className="bg-gray-50 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <code className="flex-1 bg-white px-4 py-3 rounded-lg text-sm text-gray-700 break-all font-mono border border-gray-200">
              {APTOS_WALLET}
            </code>
            <button
              onClick={copyWalletAddress}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-lg text-sm transition-colors flex-shrink-0"
            >
              نسخ
            </button>
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">خطوات شحن الرصيد</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-lg">
            <span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">1</span>
            <div>
              <p className="font-medium text-gray-800">افتح تطبيق OKX</p>
              <p className="text-sm text-gray-600">وانسخ عنوان المحفظة أعلاه</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-emerald-50 rounded-lg">
            <span className="w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">2</span>
            <div>
              <p className="font-medium text-gray-800">أرسل المبلغ المطلوب</p>
              <p className="text-sm text-gray-600">أرسل المبلغ عبر OKX إلى العنوان المذكور</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-purple-50 rounded-lg">
            <span className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">3</span>
            <div>
              <p className="font-medium text-gray-800">احفظ رقم المعاملة</p>
              <p className="text-sm text-gray-600">انسخ Transaction Hash من OKX</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-amber-50 rounded-lg">
            <span className="w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">4</span>
            <div>
              <p className="font-medium text-gray-800">التقط صورة للدفع</p>
              <p className="text-sm text-gray-600">التقط أو اختر لقطة شاشة للدفع</p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 bg-red-50 rounded-lg">
            <span className="w-8 h-8 bg-red-600 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">5</span>
            <div>
              <p className="font-medium text-gray-800">أنشئ طلب الشحن</p>
              <p className="text-sm text-gray-600">اضغط على زر "شحن الرصيد" وأدخل البيانات</p>
            </div>
          </div>
        </div>
      </div>

      {/* Balance History */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">طلباتي السابقة</h3>
        </div>
        {userBalanceRequests.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <span className="text-6xl mb-4 block">📋</span>
            <p>لا توجد طلبات سابقة</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {userBalanceRequests.map((request) => (
              <div key={request.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">
                    {request.amount} $
                    <span className={`mr-2 text-xs px-2 py-0.5 rounded ${
                      request.depositType === 'investment' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                    }`}>
                      {request.depositType === 'investment' ? 'استثمار' : 'شحن'}
                    </span>
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(request.createdAt).toLocaleDateString('ar-DZ')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  request.status === 'approved'
                    ? 'bg-emerald-100 text-emerald-700'
                    : request.status === 'rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {request.status === 'approved' ? 'تمت الموافقة' :
                   request.status === 'rejected' ? 'مرفوض' : 'في الانتظار'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Deposit Modal */}
      {showDepositModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-800 mb-6">إنشاء طلب شحن</h3>

            {/* Type Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">نوع الطلب</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setDepositType('balance')}
                  className={`p-4 rounded-xl border-2 transition-colors ${
                    depositType === 'balance'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-gray-200 hover:border-emerald-400'
                  }`}
                >
                  <span className="text-2xl block mb-2">💰</span>
                  <span className="font-semibold">شحن رصيد</span>
                </button>
                <button
                  onClick={() => setDepositType('investment')}
                  className={`p-4 rounded-xl border-2 transition-colors ${
                    depositType === 'investment'
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-gray-200 hover:border-emerald-400'
                  }`}
                >
                  <span className="text-2xl block mb-2">📈</span>
                  <span className="font-semibold">للاستثمار</span>
                </button>
              </div>
            </div>

            {/* Amount Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                المبلغ ($)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="أدخل المبلغ"
                min="1"
              />
            </div>

            {/* Transaction Hash Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                رقم المعاملة (Transaction Hash)
              </label>
              <input
                type="text"
                value={transactionHash}
                onChange={(e) => setTransactionHash(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="أدخل رقم المعاملة من OKX"
              />
              <p className="text-xs text-gray-500 mt-1">
                ستجد رقم المعاملة في تفاصيل التحويل في تطبيق OKX
              </p>
            </div>

            {/* Payment Proof Upload */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                صورة إثبات الدفع
              </label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                className="hidden"
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center cursor-pointer hover:border-emerald-400 hover:bg-emerald-50 transition-colors"
              >
                {paymentProof ? (
                  <div className="relative">
                    <img
                      src={paymentProof}
                      alt="إثبات الدفع"
                      className="max-h-40 mx-auto rounded-lg"
                    />
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPaymentProof(null);
                      }}
                      className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <>
                    <span className="text-4xl block mb-2">📷</span>
                    <p className="text-sm text-gray-600">
                      اضغط لاختيار صورة أو التقاط صورة شاشة
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      PNG, JPG حتى 5 ميجابايت
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Warning */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
              <div className="flex items-start gap-3">
                <span className="text-2xl">⚠️</span>
                <div>
                  <p className="font-semibold text-amber-800">هام جداً!</p>
                  <p className="text-sm text-amber-700 mt-1">
                    يجب إرسال المبلغ أولاً عبر OKX، ثم إرفاق صورة إثبات الدفع ورقم المعاملة. لن يتم إضافة الرصيد إلا بعد التأكد من صحة الدفع.
                  </p>
                </div>
              </div>
            </div>

            {/* Wallet Address Preview */}
            <div className="bg-gray-50 p-3 rounded-lg mb-6">
              <p className="text-xs text-gray-500 mb-1">عنوان المحفظة:</p>
              <code className="text-xs text-gray-700 break-all">{APTOS_WALLET}</code>
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleDepositRequest}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition-colors"
              >
                تأكيد الطلب
              </button>
              <button
                onClick={() => {
                  setShowDepositModal(false);
                  setAmount('');
                  setTransactionHash('');
                  setPaymentProof(null);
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

export default BalanceSection;