import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { STORES } from '../types';
import StoresSection from '../components/StoresSection';
import ReferralSection from '../components/ReferralSection';
import BalanceSection from '../components/BalanceSection';
import InvestmentsSection from '../components/InvestmentsSection';
import WithdrawalsSection from '../components/WithdrawalsSection';
import AdminPanel from '../components/AdminPanel';
import MessagesPanel from '../components/MessagesPanel';
import ProfileSection from '../components/ProfileSection';
import ProductTasksSection from '../components/ProductTasksSection';

type TabType = 'profile' | 'investments' | 'products' | 'stores' | 'balance' | 'referrals' | 'withdrawals' | 'messages' | 'admin';

const DashboardPage: React.FC = () => {
  const { currentUser, isAdmin, logout, balanceRequests, investments, withdrawals } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('profile');

  useEffect(() => {
    if (!currentUser) {
      navigate('/');
    }
  }, [currentUser, navigate]);

  if (!currentUser) {
    return null;
  }

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Get pending requests for admin
  const pendingBalanceRequests = balanceRequests.filter((r) => r.status === 'pending');
  const pendingInvestments = investments.filter((i) => i.status === 'pending');
  const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending');
  const totalPending = pendingBalanceRequests.length + pendingInvestments.length + pendingWithdrawals.length;

  // Top Navigation Only - All tabs
  const menuItems = [
    { id: 'profile', label: 'الملف', icon: '👤' },
    { id: 'investments', label: 'الاستثمار', icon: '💰' },
    { id: 'products', label: 'المهام', icon: '🎁' },
    { id: 'stores', label: 'المتاجر', icon: '🏪' },
    { id: 'balance', label: 'الرصيد', icon: '💳' },
    { id: 'referrals', label: 'الإحالات', icon: '👥' },
    { id: 'withdrawals', label: 'السحب', icon: '🏧' },
    { id: 'messages', label: 'الرسائل', icon: '📨', badge: totalPending > 0 ? totalPending : undefined },
    ...(isAdmin ? [{ id: 'admin', label: 'لوحة المدير', icon: '⚙️' }] : []),
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-emerald-600 text-white p-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">👤</span>
            <div>
              <p className="font-bold">{currentUser.balance.toFixed(2)} $</p>
              <p className="text-xs text-emerald-200">
                {currentUser.storeType ? STORES.find((s) => s.type === currentUser.storeType)?.nameAr : 'غير مشترك'}
              </p>
            </div>
          </div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <img src="/logo.svg" alt="SacShop" className="w-8 h-8" />
            SacShop
          </h1>
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-emerald-700 rounded-lg"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </header>

      {/* Top Navigation Tabs - All tabs in horizontal scroll */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto flex overflow-x-auto scrollbar-hide">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as TabType)}
              className={`flex-shrink-0 flex flex-col items-center gap-1 px-4 py-3 min-w-[70px] transition-colors relative ${
                activeTab === item.id
                  ? 'text-emerald-600 border-b-2 border-emerald-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <div className="relative">
                <span className="text-xl">{item.icon}</span>
                {item.badge && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-4 h-4 flex items-center justify-center">
                    {item.badge > 9 ? '9+' : item.badge}
                  </span>
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="p-4">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'profile' && <ProfileSection />}
          {activeTab === 'products' && <ProductTasksSection />}
          {activeTab === 'stores' && <StoresSection />}
          {activeTab === 'referrals' && <ReferralSection />}
          {activeTab === 'balance' && <BalanceSection />}
          {activeTab === 'investments' && <InvestmentsSection />}
          {activeTab === 'withdrawals' && <WithdrawalsSection />}
          {activeTab === 'messages' && <MessagesPanel />}
          {activeTab === 'admin' && isAdmin && <AdminPanel />}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;