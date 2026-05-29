import React from 'react';
import { useApp } from '../context/AppContext';
import { MACHINES, STORES } from '../types';

const InvestmentsSection: React.FC = () => {
  const { currentUser, investments, addInvestment } = useApp();

  if (!currentUser) return null;

  const userInvestments = investments.filter(i => i.userId === currentUser.id);

  const handleInvest = (machineId: string, amount: number) => {
    if (currentUser.balance < amount) {
      alert('الرصيد غير كافي. يرجى شحن الرصيد أولاً.');
      return;
    }

    const confirmed = confirm(`هل أنت متأكد من الاستثمار بـ ${amount} $؟`);
    if (confirmed) {
      addInvestment(currentUser.id, machineId, 'bronze', amount);
      alert('تم إرسال طلب الاستثمار بنجاح. في انتظار موافقة المدير.');
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">الاستثمار</h2>

      {/* Available Investments */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {MACHINES.map((machine) => (
          <div key={machine.id} className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
              <h3 className="text-xl font-bold">{machine.nameAr}</h3>
              <p className="text-blue-100 mt-1">{machine.description}</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500">السعر</p>
                  <p className="text-2xl font-bold text-emerald-600">{machine.price} $</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 text-center">
                  <p className="text-sm text-gray-500">الأرباح اليومية</p>
                  <p className="text-2xl font-bold text-blue-600">+{machine.dailyProfit} $</p>
                </div>
              </div>
              <button
                onClick={() => handleInvest(machine.id, machine.price)}
                disabled={currentUser.balance < machine.price}
                className={`w-full py-3 rounded-xl font-semibold transition-colors ${
                  currentUser.balance >= machine.price
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {currentUser.balance < machine.price ? 'الرصيد غير كافي' : 'استثمر الآن'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Investment History */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">سجل الاستثمارات</h3>
        </div>
        {userInvestments.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <span className="text-6xl mb-4 block">📈</span>
            <p>لا يوجد استثمارات سابقة</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {userInvestments.map((investment) => (
              <div key={investment.id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">{investment.amount} $</p>
                  <p className="text-sm text-gray-500">
                    {new Date(investment.createdAt).toLocaleDateString('ar-DZ')}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  investment.status === 'approved'
                    ? 'bg-emerald-100 text-emerald-700'
                    : investment.status === 'rejected'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {investment.status === 'approved' ? 'تمت الموافقة' :
                   investment.status === 'rejected' ? 'مرفوض' : 'في الانتظار'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default InvestmentsSection;