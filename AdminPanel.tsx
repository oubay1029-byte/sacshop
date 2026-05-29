import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { STORES, REFERRAL_EARNINGS } from '../types';

type AdminTab = 'requests' | 'users' | 'referrals' | 'stats' | 'managers';

const AdminPanel: React.FC = () => {
  const {
    users,
    balanceRequests,
    investments,
    withdrawals,
    approveBalanceRequest,
    rejectBalanceRequest,
    approveInvestment,
    rejectInvestment,
    approveWithdrawal,
    rejectWithdrawal,
    getUserById,
    getReferrals,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('requests');
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [newManagerPhone, setNewManagerPhone] = useState('');

  // Calculate stats
  const totalUsers = users.length;
  const totalBalance = users.reduce((sum, u) => sum + u.balance, 0);
  const pendingBalanceRequests = balanceRequests.filter(r => r.status === 'pending').length;
  const pendingInvestments = investments.filter(i => i.status === 'pending').length;
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending').length;
  const totalPending = pendingBalanceRequests + pendingInvestments + pendingWithdrawals;

  // Get managers (users with role 'manager')
  const managers = users.filter(u => u.role === 'manager' || u.id === '1001');

  const tabs = [
    { id: 'requests', label: 'الطلبات', count: totalPending },
    { id: 'users', label: 'المستخدمين', count: totalUsers },
    { id: 'managers', label: 'المديرين', count: managers.length },
    { id: 'referrals', label: 'الإحالات', count: 0 },
    { id: 'stats', label: 'الإحصائيات', count: 0 },
  ];

  // Handle appointing new manager
  const handleAppointManager = () => {
    if (!newManagerPhone.trim()) {
      alert('يرجى إدخال رقم الهاتف');
      return;
    }

    const user = users.find(u => u.phone === newManagerPhone.trim());
    if (!user) {
      alert('المستخدم غير موجود');
      return;
    }

    if (user.role === 'admin' || user.role === 'manager') {
      alert('هذا المستخدم مدير بالفعل');
      return;
    }

    // Update user role
    const updatedUsers = users.map(u =>
      u.id === user.id ? { ...u, role: 'manager' as const } : u
    );
    localStorage.setItem('sacshop_users', JSON.stringify(updatedUsers));
    setNewManagerPhone('');
    alert(`تم تعيين ${user.phone} كمشرف بنجاح`);
    window.location.reload();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">لوحة المدير</h2>

      {/* Admin Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white">
          <p className="text-emerald-100 text-sm">إجمالي المستخدمين</p>
          <p className="text-3xl font-bold mt-1">{totalUsers}</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <p className="text-blue-100 text-sm">إجمالي الأرصدة</p>
          <p className="text-3xl font-bold mt-1">{totalBalance.toFixed(2)} $</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl p-4 text-white">
          <p className="text-orange-100 text-sm">طلبات معلقة</p>
          <p className="text-3xl font-bold mt-1">{totalPending}</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <p className="text-purple-100 text-sm">إجمالي الإحالات</p>
          <p className="text-3xl font-bold mt-1">
            {users.reduce((sum, u) => sum + u.referrals.length, 0)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as AdminTab)}
            className={`px-6 py-3 rounded-xl font-medium transition-colors whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {tab.label}
            {tab.count > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'requests' && (
        <div className="space-y-6">
          {/* Balance Requests with Images */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 bg-emerald-50">
              <h3 className="text-lg font-semibold text-gray-800">طلبات شحن الرصيد</h3>
            </div>
            {balanceRequests.filter(r => r.status === 'pending').length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p>لا توجد طلبات معلقة</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {balanceRequests
                  .filter(r => r.status === 'pending')
                  .map((request) => {
                    const user = getUserById(request.userId);
                    return (
                      <div key={request.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                                <span className="text-lg">👤</span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-800">
                                  {user?.phone || request.userPhone}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {new Date(request.createdAt).toLocaleDateString('ar-DZ')}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-3">
                              <div className="bg-emerald-50 rounded-lg p-3">
                                <p className="text-sm text-gray-500">المبلغ المطلوب</p>
                                <p className="text-2xl font-bold text-emerald-600">{request.amount} $</p>
                              </div>
                              <div className="bg-blue-50 rounded-lg p-3">
                                <p className="text-sm text-gray-500">نوع الطلب</p>
                                <p className="font-semibold text-blue-600">
                                  {request.depositType === 'investment' ? 'استثمار' : 'شحن رصيد'}
                                </p>
                              </div>
                            </div>

                            {request.transactionHash && (
                              <div className="mt-3 bg-gray-50 rounded-lg p-3">
                                <p className="text-sm text-gray-500">رقم المعاملة (TX Hash):</p>
                                <code className="text-xs text-gray-700 break-all font-mono">{request.transactionHash}</code>
                              </div>
                            )}

                            {/* Payment Proof Image */}
                            {request.paymentProof && (
                              <div className="mt-3">
                                <p className="text-sm text-gray-500 mb-2">صورة إثبات الدفع:</p>
                                <div
                                  className="relative cursor-pointer group"
                                  onClick={() => setSelectedImage(request.paymentProof!)}
                                >
                                  <img
                                    src={request.paymentProof}
                                    alt="إثبات الدفع"
                                    className="max-h-48 rounded-lg border-2 border-gray-200 hover:border-emerald-400 transition-colors"
                                  />
                                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                                    <span className="text-white font-medium">🔍 اضغط للتكبير</span>
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="mt-3 bg-amber-50 rounded-lg p-3">
                              <p className="text-xs text-amber-700">
                                <span className="font-semibold">⚠️ ملاحظة:</span> تأكد من صحة الدفع قبل الموافقة.
                                رابط المحفظة: <code className="text-xs">{request.walletAddress}</code>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => approveBalanceRequest(request.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                              ✓ موافقة
                            </button>
                            <button
                              onClick={() => rejectBalanceRequest(request.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                              ✕ رفض
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Investments */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 bg-blue-50">
              <h3 className="text-lg font-semibold text-gray-800">طلبات الاستثمار</h3>
            </div>
            {investments.filter(i => i.status === 'pending').length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p>لا توجد طلبات معلقة</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {investments
                  .filter(i => i.status === 'pending')
                  .map((investment) => {
                    const user = getUserById(investment.userId);
                    const store = STORES.find(s => s.type === investment.storeType);
                    return (
                      <div key={investment.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-3 mb-2">
                              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-lg">💰</span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-800">
                                  {user?.phone || 'غير معروف'}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {new Date(investment.createdAt).toLocaleDateString('ar-DZ')}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-2">
                              <div className="bg-blue-50 rounded-lg p-3">
                                <p className="text-sm text-gray-500">المبلغ</p>
                                <p className="text-2xl font-bold text-blue-600">{investment.amount} $</p>
                              </div>
                              <div className="bg-purple-50 rounded-lg p-3">
                                <p className="text-sm text-gray-500">نوع المتجر</p>
                                <p className="font-semibold text-purple-600">{store?.nameAr || investment.storeType}</p>
                              </div>
                            </div>

                            {store && (
                              <p className="text-sm text-gray-600 mt-2">
                                💡 ربح يومي: <span className="font-bold text-emerald-600">+{store.dailyProfit} $/يوم</span>
                              </p>
                            )}
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => approveInvestment(investment.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                              ✓ موافقة
                            </button>
                            <button
                              onClick={() => rejectInvestment(investment.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                              ✕ رفض
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>

          {/* Withdrawals */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200 bg-purple-50">
              <h3 className="text-lg font-semibold text-gray-800">طلبات السحب</h3>
            </div>
            {withdrawals.filter(w => w.status === 'pending').length === 0 ? (
              <div className="p-12 text-center text-gray-500">
                <p>لا توجد طلبات معلقة</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {withdrawals
                  .filter(w => w.status === 'pending')
                  .map((withdrawal) => {
                    const user = getUserById(withdrawal.userId);
                    return (
                      <div key={withdrawal.id} className="p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center gap-3 mb-2">
                              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-lg">🏧</span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-800">
                                  {user?.phone || 'غير معروف'}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {new Date(withdrawal.createdAt).toLocaleDateString('ar-DZ')}
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mt-2">
                              <div className="bg-purple-50 rounded-lg p-3">
                                <p className="text-sm text-gray-500">المبلغ المطلوب</p>
                                <p className="text-2xl font-bold text-purple-600">{withdrawal.amount} $</p>
                              </div>
                              <div className="bg-green-50 rounded-lg p-3">
                                <p className="text-sm text-gray-500">صافي المبلغ (بعد 5% خصم)</p>
                                <p className="text-xl font-bold text-green-600">{(withdrawal.amount * 0.95).toFixed(2)} $</p>
                              </div>
                            </div>

                            {/* Withdrawal timing info */}
                            <div className="mt-2 bg-amber-50 rounded-lg p-3 text-xs text-amber-700">
                              <p>⏰ وقت السحب: 48 ساعة (الجمعة والسبت والأحد عطلة)</p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => approveWithdrawal(withdrawal.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                              ✓ موافقة
                            </button>
                            <button
                              onClick={() => rejectWithdrawal(withdrawal.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                            >
                              ✕ رفض
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">جميع المستخدمين</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {users.map((user) => (
              <div key={user.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => setExpandedUser(expandedUser === user.id ? null : user.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                      <span className="text-xl">
                        {user.role === 'admin' ? '👑' : user.role === 'manager' ? '⭐' : '👤'}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{user.phone}</p>
                      <p className="text-sm text-gray-500">
                        ID: {user.id.substring(0, 8)} | كود: {user.referralCode}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-emerald-600">{user.balance.toFixed(2)} $</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      user.storeType
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {user.storeType
                        ? STORES.find(s => s.type === user.storeType)?.nameAr
                        : 'غير مشترك'}
                    </span>
                    {user.role === 'manager' && (
                      <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-medium">
                        مشرف
                      </span>
                    )}
                    <svg
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        expandedUser === user.id ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
                {expandedUser === user.id && (
                  <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">تاريخ التسجيل</p>
                        <p className="font-medium">{new Date(user.createdAt).toLocaleDateString('ar-DZ')}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">عدد المدعوين</p>
                        <p className="font-medium">{user.referrals.length}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">أرباح الإحالة</p>
                        <p className="font-medium">{user.referralEarnings.toFixed(2)} $</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">دعي من</p>
                        <p className="font-medium">{user.referredBy || 'لا أحد'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'managers' && (
        <div className="space-y-6">
          {/* Appoint New Manager */}
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white">
            <h3 className="text-lg font-semibold mb-4">تعيين مشرف جديد</h3>
            <p className="text-amber-100 text-sm mb-4">
              أدخل رقم هاتف المستخدم لتعيينه كمشرف. يمكن للمشرفين إدارة الإحالات والمهام.
            </p>
            <div className="flex gap-4">
              <input
                type="tel"
                value={newManagerPhone}
                onChange={(e) => setNewManagerPhone(e.target.value)}
                placeholder="رقم الهاتف..."
                className="flex-1 px-4 py-3 rounded-xl text-gray-800"
              />
              <button
                onClick={handleAppointManager}
                className="bg-white text-amber-600 font-semibold px-6 py-3 rounded-xl hover:bg-amber-50 transition-colors"
              >
                تعيين المشرف
              </button>
            </div>
          </div>

          {/* Current Managers */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">المدراء والمشرفون</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {managers.map((manager) => (
                <div key={manager.id} className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      manager.role === 'admin' ? 'bg-amber-100' : 'bg-emerald-100'
                    }`}>
                      <span className="text-2xl">{manager.role === 'admin' ? '👑' : '⭐'}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{manager.phone}</p>
                      <p className="text-sm text-gray-500">
                        {manager.role === 'admin' ? 'مدير عام' : 'مشرف'}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    manager.role === 'admin'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {manager.role === 'admin' ? 'مدير عام' : 'مشرف'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'referrals' && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">شبكة الإحالة</h3>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {users
                .filter(u => u.role === 'admin' || u.role === 'manager')
                .map((admin) => (
                  <div key={admin.id} className="border border-amber-200 rounded-xl p-4 bg-amber-50">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-3xl">{admin.role === 'admin' ? '👑' : '⭐'}</span>
                      <div>
                        <p className="font-bold text-amber-800">{admin.phone}</p>
                        <p className="text-sm text-amber-600">
                          {admin.role === 'admin' ? 'مدير عام' : 'مشرف'} - كود: {admin.referralCode}
                        </p>
                      </div>
                    </div>
                    <ReferralTree userId={admin.id} getUserById={getUserById} getReferrals={getReferrals} />
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="space-y-6">
          {/* Store Distribution */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">توزيع المتاجر</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {STORES.map((store) => {
                const count = users.filter(u => u.storeType === store.type).length;
                return (
                  <div key={store.id} className="bg-gray-50 rounded-xl p-4 text-center">
                    <div className="text-3xl font-bold text-gray-800">{count}</div>
                    <p className="text-sm text-gray-500 mt-1">{store.nameAr}</p>
                  </div>
                );
              })}
              <div className="bg-gray-50 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-gray-800">
                  {users.filter(u => !u.storeType).length}
                </div>
                <p className="text-sm text-gray-500 mt-1">غير مشترك</p>
              </div>
            </div>
          </div>

          {/* Referral Earnings */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">أرباح الإحالة حسب نوع المتجر</h3>
            <div className="space-y-4">
              {STORES.map((store) => (
                <div key={store.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">{store.nameAr}</span>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">لكل دعوة:</p>
                    <p className="font-bold text-emerald-600">
                      {Object.entries(REFERRAL_EARNINGS[store.type])
                        .filter(([, value]) => value > 0)
                        .map(([key, value]) => `${key}: +${value}$`)
                        .join(' | ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">النشاط الأخير</h3>
            <div className="space-y-4">
              {([
                ...balanceRequests.map(r => ({ ...r, type: 'balance' as const })),
                ...investments.map(i => ({ ...i, type: 'investment' as const, amount: i.amount })),
                ...withdrawals.map(w => ({ ...w, type: 'withdrawal' as const, amount: w.amount }))
              ] as Array<{ id: string; createdAt: string; status: string; amount?: number; type: string }>)
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 10)
                .map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-800">
                        {item.amount ? `${item.amount} $` : item.type}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(item.createdAt).toLocaleDateString('ar-DZ')}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      item.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                      item.status === 'rejected' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {item.status === 'approved' ? 'تمت الموافقة' :
                       item.status === 'rejected' ? 'مرفوض' : 'معلق'}
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="max-w-4xl max-h-full">
            <img
              src={selectedImage}
              alt="إثبات الدفع"
              className="max-w-full max-h-[90vh] rounded-lg shadow-2xl"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 bg-white text-gray-800 px-4 py-2 rounded-lg font-medium"
            >
              ✕ إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper component for referral tree
const ReferralTree: React.FC<{
  userId: string;
  getUserById: (id: string) => any;
  getReferrals: (id: string) => any[];
}> = ({ userId, getUserById, getReferrals }) => {
  const referrals = getReferrals(userId);

  if (referrals.length === 0) return null;

  return (
    <div className="ml-6 border-l-2 border-emerald-300 pl-4 space-y-3">
      {referrals.map((referral) => (
        <div key={referral.id}>
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-emerald-200">
            <span className="text-xl">👤</span>
            <div className="flex-1">
              <p className="font-medium text-gray-800">{referral.phone}</p>
              <p className="text-xs text-gray-500">كود: {referral.referralCode}</p>
            </div>
            <span className={`px-2 py-1 rounded text-xs ${
              referral.storeType ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
            }`}>
              {referral.storeType || 'غير مشترك'}
            </span>
          </div>
          <ReferralTree userId={referral.id} getUserById={getUserById} getReferrals={getReferrals} />
        </div>
      ))}
    </div>
  );
};

export default AdminPanel;