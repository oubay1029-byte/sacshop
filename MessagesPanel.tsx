import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const MessagesPanel: React.FC = () => {
  const { currentUser, isAdmin, balanceRequests, investments, withdrawals, users, messages, sendMessage, getMessagesForUser, markMessageAsRead, getUnreadCount } = useApp();
  const [newMessage, setNewMessage] = useState('');
  const [showCompose, setShowCompose] = useState(false);

  if (!currentUser) return null;

  // Get user's messages
  const userMessages = getMessagesForUser(currentUser.id);

  // Admin user ID
  const adminUserId = '1001';

  // Get admin's unread count for current user
  const unreadFromAdmin = userMessages.filter(m => m.fromUserId === adminUserId && m.status === 'unread').length;

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    if (isAdmin) {
      // Admin can send to any user - for now, just send to self (admin can view all messages)
      sendMessage(adminUserId, newMessage);
    } else {
      // Regular users send to admin
      sendMessage(adminUserId, newMessage);
    }

    setNewMessage('');
    setShowCompose(false);
    alert('تم إرسال الرسالة بنجاح!');
  };

  const handleMarkAsRead = (messageId: string) => {
    markMessageAsRead(messageId);
  };

  // Get display messages
  const displayMessages = isAdmin
    ? messages.filter(m => m.fromUserId !== adminUserId)
    : userMessages.filter(m => m.fromUserId === adminUserId || m.toUserId === adminUserId);

  // Count pending requests
  const pendingBalanceRequests = balanceRequests.filter(r => r.status === 'pending');
  const pendingInvestments = investments.filter(i => i.status === 'pending');
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');
  const totalPending = pendingBalanceRequests.length + pendingInvestments.length + pendingWithdrawals.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">الرسائل</h2>
        {!isAdmin && (
          <button
            onClick={() => setShowCompose(!showCompose)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-medium transition-colors"
          >
            {showCompose ? 'إلغاء' : '📩 إرسال رسالة للمدير'}
          </button>
        )}
      </div>

      {/* Compose Message */}
      {showCompose && !isAdmin && (
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">إرسال رسالة للمدير</h3>
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 mb-4"
            placeholder="اكتب رسالتك هنا..."
            rows={4}
          />
          <div className="flex gap-4">
            <button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              إرسال
            </button>
            <button
              onClick={() => {
                setShowCompose(false);
                setNewMessage('');
              }}
              className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-xl font-medium transition-colors"
            >
              إلغاء
            </button>
          </div>
        </div>
      )}

      {/* Messages from Admin (for regular users) */}
      {!isAdmin && userMessages.filter(m => m.fromUserId === adminUserId).length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">رسائل من المدير</h3>
            {unreadFromAdmin > 0 && (
              <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                {unreadFromAdmin} غير مقروءة
              </span>
            )}
          </div>
          <div className="divide-y divide-gray-200">
            {userMessages.filter(m => m.fromUserId === adminUserId).map((msg) => (
              <div
                key={msg.id}
                className={`p-4 cursor-pointer hover:bg-gray-50 ${msg.status === 'unread' ? 'bg-blue-50' : ''}`}
                onClick={() => msg.status === 'unread' && handleMarkAsRead(msg.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {msg.status === 'unread' && (
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    )}
                    <span className="font-medium text-gray-800">المدير</span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(msg.createdAt).toLocaleDateString('ar-DZ')}
                  </span>
                </div>
                <p className="text-gray-700">{msg.content}</p>
                {msg.status === 'unread' && (
                  <span className="text-xs text-blue-600 mt-2 block">اضغط للقراءة</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* User's sent messages */}
      {userMessages.filter(m => m.fromUserId === currentUser.id).length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">رسائلك المرسلة</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {userMessages.filter(m => m.fromUserId === currentUser.id).map((msg) => (
              <div key={msg.id} className="p-4 bg-gray-50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-600">أنت</span>
                  <span className="text-sm text-gray-500">
                    {new Date(msg.createdAt).toLocaleDateString('ar-DZ')}
                  </span>
                </div>
                <p className="text-gray-700">{msg.content}</p>
                <span className="text-xs text-emerald-600 mt-2 block">✓ تم الإرسال</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No Messages */}
      {userMessages.filter(m => m.fromUserId === adminUserId).length === 0 && userMessages.filter(m => m.fromUserId === currentUser.id).length === 0 && !showCompose && (
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <span className="text-6xl mb-4 block">📨</span>
          <p className="text-gray-500">لا توجد رسائل</p>
          {!isAdmin && (
            <p className="text-gray-400 mt-2">يمكنك إرسال رسالة للمدير من الزر أعلاه</p>
          )}
        </div>
      )}

      {/* Admin: Pending Requests Summary */}
      {isAdmin && (
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-4">طلبات تنتظر المراجعة</h3>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-3xl font-bold">{pendingBalanceRequests.length}</p>
              <p className="text-sm text-amber-200">شحن رصيد</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{pendingInvestments.length}</p>
              <p className="text-sm text-amber-200">استثمار</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold">{pendingWithdrawals.length}</p>
              <p className="text-sm text-amber-200">سحب</p>
            </div>
          </div>
        </div>
      )}

      {/* Admin: User Messages */}
      {isAdmin && displayMessages.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800">رسائل المستخدمين</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {displayMessages.map((msg) => {
              const fromUser = users.find(u => u.id === msg.fromUserId);
              const toUser = users.find(u => u.id === msg.toUserId);
              return (
                <div key={msg.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <span className="font-medium text-gray-800">
                        {fromUser?.phone || 'مستخدم'}
                      </span>
                      <span className="text-gray-400 mx-2">→</span>
                      <span className="text-gray-600">
                        {toUser?.phone || 'المدير'}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(msg.createdAt).toLocaleDateString('ar-DZ')}
                    </span>
                  </div>
                  <p className="text-gray-700">{msg.content}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Admin: Pending Balance Requests */}
      {isAdmin && pendingBalanceRequests.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">طلبات شحن الرصيد</h3>
            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium">
              {pendingBalanceRequests.length}
            </span>
          </div>
          <div className="divide-y divide-gray-200">
            {pendingBalanceRequests.map((request) => (
              <div key={request.id} className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium text-gray-800">{request.userPhone}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(request.createdAt).toLocaleDateString('ar-DZ')}
                    </p>
                  </div>
                  <span className="text-2xl font-bold text-emerald-600">{request.amount} $</span>
                </div>
                {request.paymentProof && (
                  <p className="text-sm text-gray-600">📎 مرفق إثبات الدفع</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin: Pending Investments */}
      {isAdmin && pendingInvestments.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">طلبات الاستثمار</h3>
            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
              {pendingInvestments.length}
            </span>
          </div>
          <div className="divide-y divide-gray-200">
            {pendingInvestments.map((inv) => {
              const user = users.find(u => u.id === inv.userId);
              return (
                <div key={inv.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-gray-800">{user?.phone || 'مستخدم'}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(inv.createdAt).toLocaleDateString('ar-DZ')}
                      </p>
                    </div>
                    <span className="text-2xl font-bold text-blue-600">{inv.amount} $</span>
                  </div>
                  <p className="text-sm text-gray-600">نوع المتجر: {inv.storeType}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Admin: Pending Withdrawals */}
      {isAdmin && pendingWithdrawals.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">طلبات السحب</h3>
            <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
              {pendingWithdrawals.length}
            </span>
          </div>
          <div className="divide-y divide-gray-200">
            {pendingWithdrawals.map((withdrawal) => {
              const user = users.find(u => u.id === withdrawal.userId);
              return (
                <div key={withdrawal.id} className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-gray-800">{user?.phone || 'مستخدم'}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(withdrawal.createdAt).toLocaleDateString('ar-DZ')}
                      </p>
                    </div>
                    <span className="text-2xl font-bold text-purple-600">{withdrawal.amount} $</span>
                  </div>
                  {withdrawal.aptosId && (
                    <p className="text-sm text-gray-600">معرف Aptos: {withdrawal.aptosId}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MessagesPanel;