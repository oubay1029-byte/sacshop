import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ADMIN_CONFIG } from '../types';

const AdminDashboardPage: React.FC = () => {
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
    logout,
  } = useApp();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState<'requests' | 'users' | 'stats'>('requests');
  const [expandedRequest, setExpandedRequest] = useState<string | null>(null);

  // Check if admin is logged in
  useEffect(() => {
    const isAdminLoggedIn = sessionStorage.getItem('adminLoggedIn');
    if (!isAdminLoggedIn) {
      navigate('/admin-login');
    }
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('adminLoggedIn');
    sessionStorage.removeItem('adminPhone');
    logout();
    navigate('/admin-login');
  };

  // Get pending requests
  const pendingBalanceRequests = balanceRequests.filter((r) => r.status === 'pending');
  const pendingInvestments = investments.filter((i) => i.status === 'pending');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');
  const totalPending = pendingBalanceRequests.length + pendingInvestments.length + pendingWithdrawals.length;

  // Calculate stats
  const totalUsers = users.length;
  const totalBalance = users.reduce((sum, u) => sum + u.balance, 0);
  const totalReferrals = users.reduce((sum, u) => sum + u.referrals.length, 0);

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gray-900 text-white p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center">
              <span className="text-2xl">👑</span>
            </div>
            <div>
              <h1 className="text-xl font-bold">لوحة مدير SacShop</h1>
              <p className="text-gray-400 text-sm">{ADMIN_CONFIG.phone}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-medium transition-colors"
          >
            تسجيل الخروج
          </button>
        </div>
      </header>

      {/* Stats Bar */}
      <div className="bg-white shadow-md p-4">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-emerald-50 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-emerald-600">{totalUsers}</p>
            <p className="text-sm text-gray-600">إجمالي المستخدمين</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-blue-600">{totalPending}</p>
            <p className="text-sm text-gray-600">طلبات معلقة</p>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-purple-600">{totalBalance.toFixed(2)} $</p>
            <p className="text-sm text-gray-600">إجمالي الأرصدة</p>
          </div>
          <div className="bg-orange-50 rounded-xl p-4 text-center">
            <p className="text-3xl font-bold text-orange-600">{totalReferrals}</p>
            <p className="text-sm text-gray-600">إجمالي الإحالات</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto p-4">
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveSection('requests')}
            className={`px-6 py-3 rounded-xl font-medium transition-colors ${
              activeSection === 'requests'
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            الطلبات
            {totalPending > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                {totalPending}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveSection('users')}
            className={`px-6 py-3 rounded-xl font-medium transition-colors ${
              activeSection === 'users'
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            المستخدمين
          </button>
          <button
            onClick={() => setActiveSection('stats')}
            className={`px-6 py-3 rounded-xl font-medium transition-colors ${
              activeSection === 'stats'
                ? 'bg-emerald-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            الإحصائيات
          </button>
        </div>

        {/* Content */}
        {activeSection === 'requests' && (
          <div className="space-y-6">
            {/* Balance Requests */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200 bg-emerald-50">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span>💳</span> طلبات شحن الرصيد
                </h3>
              </div>
              {pendingBalanceRequests.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <span className="text-6xl mb-4 block">✓</span>
                  <p>لا توجد طلبات معلقة</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {pendingBalanceRequests.map((request) => {
                    const user = getUserById(request.userId);
                    const isExpanded = expandedRequest === request.id;

                    return (
                      <div key={request.id} className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-2xl text-emerald-600">{request.amount} $</p>
                            <p className="text-gray-600 mt-1">
                              المستخدم: <span className="font-medium">{user?.phone || request.userPhone}</span>
                              <span className={`mr-2 text-xs px-2 py-0.5 rounded ${
                                request.depositType === 'investment' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                              }`}>
                                {request.depositType === 'investment' ? 'استثمار' : 'شحن رصيد'}
                              </span>
                            </p>
                            <p className="text-sm text-gray-400 mt-1">
                              {new Date(request.createdAt).toLocaleDateString('ar-DZ')}
                            </p>
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setExpandedRequest(isExpanded ? null : request.id)}
                              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-xl font-medium transition-colors"
                            >
                              {isExpanded ? 'إخفاء التفاصيل' : 'عرض التفاصيل'}
                            </button>
                            <button
                              onClick={() => approveBalanceRequest(request.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                            >
                              ✓ موافقة
                            </button>
                            <button
                              onClick={() => rejectBalanceRequest(request.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                            >
                              ✕ رفض
                            </button>
                          </div>
                        </div>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <h4 className="font-semibold text-gray-800 mb-3">تفاصيل الطلب</h4>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <p className="text-sm text-gray-500 mb-1">رقم المعاملة (Transaction Hash)</p>
                                <code className="block bg-white p-2 rounded text-sm text-gray-700 break-all border">
                                  {request.transactionHash || 'غير متوفر'}
                                </code>
                              </div>
                              <div>
                                <p className="text-sm text-gray-500 mb-1">عنوان المحفظة</p>
                                <code className="block bg-white p-2 rounded text-sm text-gray-700 break-all border">
                                  {request.walletAddress}
                                </code>
                              </div>
                            </div>

                            {request.paymentProof && (
                              <div className="mt-4">
                                <p className="text-sm text-gray-500 mb-2">صورة إثبات الدفع</p>
                                <img
                                  src={request.paymentProof}
                                  alt="إثبات الدفع"
                                  className="max-w-md rounded-lg border border-gray-200 cursor-pointer hover:opacity-90 transition-opacity"
                                  onClick={() => window.open(request.paymentProof, '_blank')}
                                />
                                <p className="text-xs text-gray-400 mt-1">اضغط على الصورة لتكبيرها</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Investments */}
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              <div className="p-6 border-b border-gray-200 bg-blue-50">
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span>📈</span> طلبات الاستثمار
                </h3>
              </div>
              {pendingInvestments.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <span className="text-6xl mb-4 block">✓</span>
                  <p>لا توجد طلبات معلقة</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {pendingInvestments.map((investment) => {
                    const user = getUserById(investment.userId);
                    return (
                      <div key={investment.id} className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-2xl text-blue-600">{investment.amount} $</p>
                            <p className="text-gray-600 mt-1">
                              المستخدم: {user?.phone || 'غير معروف'}
                            </p>
                            <p className="text-sm text-gray-500 mt-1">
                              نوع المتجر: {investment.storeType}
                            </p>
                            <p className="text-sm text-gray-400 mt-1">
                              {new Date(investment.createdAt).toLocaleDateString('ar-DZ')}
                            </p>
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={() => approveInvestment(investment.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                            >
                              ✓ موافقة
                            </button>
                            <button
                              onClick={() => rejectInvestment(investment.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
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
                <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                  <span>🏧</span> طلبات السحب
                </h3>
              </div>
              {pendingWithdrawals.length === 0 ? (
                <div className="p-12 text-center text-gray-500">
                  <span className="text-6xl mb-4 block">✓</span>
                  <p>لا توجد طلبات معلقة</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {pendingWithdrawals.map((withdrawal) => {
                    const user = getUserById(withdrawal.userId);
                    return (
                      <div key={withdrawal.id} className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-bold text-2xl text-purple-600">{withdrawal.amount} $</p>
                            <p className="text-sm text-gray-500">
                              صافي المبلغ: {(withdrawal.amount * 0.95).toFixed(2)} $
                            </p>
                            <p className="text-gray-600 mt-1">
                              المستخدم: {user?.phone || 'غير معروف'}
                            </p>
                            <p className="text-sm text-gray-400 mt-1">
                              {new Date(withdrawal.createdAt).toLocaleDateString('ar-DZ')}
                            </p>
                          </div>
                          <div className="flex gap-3">
                            <button
                              onClick={() => approveWithdrawal(withdrawal.id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                            >
                              ✓ موافقة
                            </button>
                            <button
                              onClick={() => rejectWithdrawal(withdrawal.id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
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

        {activeSection === 'users' && (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800">جميع المستخدمين</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">رقم الهاتف</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الرصيد</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">نوع المتجر</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الإحالات</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">أرباح الإحالة</th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{user.role === 'admin' ? '👑' : '👤'}</span>
                          <span className="font-medium">{user.phone}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-emerald-600">{user.balance.toFixed(2)} $</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          user.storeType ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {user.storeType || 'غير مشترك'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium">{user.referrals.length}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-blue-600">{user.referralEarnings.toFixed(2)} $</span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString('ar-DZ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === 'stats' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">توزيع المتاجر</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-amber-50 rounded-lg">
                  <span className="font-medium text-gray-700">متاجر البرونز</span>
                  <span className="font-bold text-amber-600">{users.filter(u => u.storeType === 'bronze').length}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                  <span className="font-medium text-gray-700">متاجر الذهب</span>
                  <span className="font-bold text-yellow-600">{users.filter(u => u.storeType === 'gold').length}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="font-medium text-gray-700">متاجر البلاتين</span>
                  <span className="font-bold text-gray-600">{users.filter(u => u.storeType === 'platinum').length}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                  <span className="font-medium text-gray-700">متاجر البرميوم</span>
                  <span className="font-bold text-purple-600">{users.filter(u => u.storeType === 'premium').length}</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <span className="font-medium text-gray-700">غير مشترك</span>
                  <span className="font-bold text-blue-600">{users.filter(u => !u.storeType).length}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">إحصائيات الاستثمار</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg">
                  <span className="font-medium text-gray-700">إجمالي الاستثمارات</span>
                  <span className="font-bold text-emerald-600">
                    {investments.filter(i => i.status === 'approved').reduce((sum, i) => sum + i.amount, 0)} $
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <span className="font-medium text-gray-700">إجمالي السحوبات</span>
                  <span className="font-bold text-blue-600">
                    {withdrawals.filter(w => w.status === 'approved').reduce((sum, w) => sum + w.amount, 0)} $
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                  <span className="font-medium text-gray-700">إجمالي طلبات الشحن</span>
                  <span className="font-bold text-purple-600">
                    {balanceRequests.filter(r => r.status === 'approved').reduce((sum, r) => sum + r.amount, 0)} $
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;