import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MACHINES, MACHINE_CATEGORIES, TASKS, PRODUCTS } from '../types';

const TasksSection: React.FC = () => {
  const { currentUser, investments, updateUser } = useApp();

  if (!currentUser) return null;

  // Get user's completed tasks
  const completedTasks = currentUser.completedTasks || [];
  const lastTaskDate = currentUser.lastTaskDate;

  // Check if it's a new day for daily tasks reset
  const today = new Date().toDateString();
  const lastTaskDay = lastTaskDate ? new Date(lastTaskDate).toDateString() : null;
  const isNewDay = lastTaskDay !== today;

  // Calculate today's earnings from investments
  const userInvestments = investments.filter(
    i => i.userId === currentUser.id && i.status === 'approved'
  );

  const totalDailyProfit = userInvestments.reduce((sum, inv) => {
    const storePrices: Record<string, number> = {
      bronze: 2,
      silver: 6,
      gold: 10,
      platinum: 15,
      diamond: 25,
      premium: 35,
    };
    return sum + (storePrices[inv.storeType] || 0);
  }, 0);

  // Available tasks
  const availableTasks = TASKS.map(task => ({
    ...task,
    completed: completedTasks.includes(task.id),
  }));

  // Daily login task auto-complete check
  const canClaimDailyLogin = isNewDay && !completedTasks.includes('daily-login');

  const handleClaimTask = (taskId: string) => {
    if (completedTasks.includes(taskId)) return;

    const task = TASKS.find(t => t.id === taskId);
    if (!task) return;

    // Update user using context
    const newCompletedTasks = [...completedTasks, taskId];
    const newBalance = currentUser.balance + task.reward;

    updateUser(currentUser.id, {
      completedTasks: newCompletedTasks,
      lastTaskDate: new Date().toISOString(),
      balance: newBalance,
    });

    alert(`تم الحصول على ${task.reward} $!`);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">المهام والمكافآت</h2>

      {/* Daily Earnings Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 mb-6 text-white">
        <div className="text-center">
          <p className="text-blue-200 mb-2">أرباحك اليومية من المتجر</p>
          <p className="text-5xl font-bold">+{totalDailyProfit.toFixed(2)} $</p>
          <p className="text-sm text-blue-200 mt-2">
            {currentUser.storeType ? 'متجرك نشط' : 'اشترِ متجراً لبدء الأرباح'}
          </p>
        </div>
      </div>

      {/* Daily Tasks */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span>📋</span> المهام اليومية
        </h3>
        <div className="space-y-3">
          {availableTasks.map((task) => {
            const isCompleted = completedTasks.includes(task.id);
            const canClaim = task.id === 'daily-login' && canClaimDailyLogin;

            return (
              <div
                key={task.id}
                className={`p-4 rounded-xl border-2 ${
                  isCompleted
                    ? 'border-gray-200 bg-gray-50'
                    : canClaim
                    ? 'border-emerald-400 bg-emerald-50'
                    : 'border-emerald-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      isCompleted ? 'bg-gray-300' : 'bg-emerald-600'
                    }`}>
                      <span className="text-2xl">{task.icon}</span>
                    </div>
                    <div>
                      <p className={`font-semibold ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                        {task.titleAr}
                      </p>
                      <p className={`text-sm ${isCompleted ? 'text-gray-400' : 'text-gray-500'}`}>
                        {task.descriptionAr}
                      </p>
                    </div>
                  </div>
                  <div className="text-left">
                    {isCompleted ? (
                      <span className="bg-gray-300 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">
                        ✓ مكتمل
                      </span>
                    ) : canClaim ? (
                      <button
                        onClick={() => handleClaimTask(task.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-full text-sm font-medium transition-colors"
                      >
                        احصل على {task.reward} $
                      </button>
                    ) : (
                      <span className="font-bold text-emerald-600">+{task.reward} $</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Products Store */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span>🎁</span> متجر المكافآت
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          استبدل نقاطك بهذه المنتجات الفاخرة. المنتجات تختفي بعد 15 دقيقة!
        </p>
        <div className="grid grid-cols-2 gap-4">
          {PRODUCTS.map((product) => (
            <div key={product.id} className="border border-gray-200 rounded-xl p-4 hover:border-emerald-400 transition-colors">
              <div className="bg-gray-100 rounded-lg p-4 mb-3 flex items-center justify-center">
                <span className="text-4xl">
                  {product.id === 'prod-1' ? '🧢' :
                   product.id === 'prod-2' ? '🧦' :
                   product.id === 'prod-3' ? '👕' : '🩳'}
                </span>
              </div>
              <h4 className="font-semibold text-gray-800">{product.nameAr}</h4>
              <p className="text-sm text-gray-500 mb-2">{product.descriptionAr}</p>
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-600">{product.pointsRequired} نقطة</span>
                <span className="text-xs text-gray-400">المخزون: {product.stock}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Machines Display */}
      <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <span>⚙️</span> الآلات المتاحة للاستثمار
        </h3>

        {MACHINE_CATEGORIES.map((category) => {
          const categoryMachines = MACHINES.filter(m => m.category === category.id);
          const userHasMachine = userInvestments.some(inv =>
            categoryMachines.some(m => m.id === inv.machineId)
          );

          return (
            <div key={category.id} className="mb-6">
              <h4 className="font-medium text-gray-700 mb-3 flex items-center gap-2">
                <span>{category.icon}</span> {category.nameAr}
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {categoryMachines.map((machine) => {
                  const hasInvested = userInvestments.some(inv => inv.machineId === machine.id);

                  return (
                    <div
                      key={machine.id}
                      className={`p-3 rounded-xl border-2 ${
                        hasInvested
                          ? 'border-emerald-400 bg-emerald-50'
                          : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xl">{category.icon}</span>
                        {hasInvested && (
                          <span className="bg-emerald-600 text-white text-[10px] px-2 py-0.5 rounded-full">
                            مفعل
                          </span>
                        )}
                      </div>
                      <h5 className="font-semibold text-gray-800 text-sm">{machine.nameAr}</h5>
                      <p className="text-xs text-gray-500 mb-2">{machine.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-600 text-sm">{machine.price} $</span>
                        <span className="text-emerald-600 text-sm">+{machine.dailyProfit}/يوم</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tips */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <span className="text-4xl">💡</span>
          <div>
            <p className="font-semibold text-amber-800">نصائح!</p>
            <ul className="text-sm text-amber-700 mt-2 space-y-1">
              <li>• سجّل دخولك يومياً للحصول على مكافأة</li>
              <li>• ادعُ أصدقاءك واحصل على عمولات</li>
              <li>• استثمر في آلات متعددة لزيادة الأرباح</li>
              <li>• أكمل المهام الخاصة للحصول على مكافآت إضافية</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TasksSection;