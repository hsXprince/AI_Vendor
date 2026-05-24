// src/components/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Users, ClipboardList, TrendingUp, Percent, DollarSign, 
  LogOut, Star, Edit, ShieldCheck, Check, Settings, X 
} from 'lucide-react';
import { getDB, updateStoreCommission } from '../utils/seedData';

export default function AdminDashboard({ currentUser, onLogout, triggerRefresh }) {
  const [activeSubTab, setActiveSubTab] = useState('metrics'); // metrics, stores, users, ledger
  const [db, setDb] = useState(getDB());
  
  // Commission editor state
  const [editingStoreId, setEditingStoreId] = useState(null);
  const [newRatePercent, setNewRatePercent] = useState('');
  const [editorError, setEditorError] = useState('');

  // Sync DB
  useEffect(() => {
    setDb(getDB());
  }, [triggerRefresh, activeSubTab]);

  // Calculations
  const allOrders = db.orders;
  const allStores = db.stores;
  const allUsers = db.users;

  const totalVolume = allOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalFeesEarned = allOrders.reduce((sum, o) => sum + o.platformFee, 0);
  
  const buyersCount = allUsers.filter(u => u.role === 'buyer').length;
  const sellersCount = allUsers.filter(u => u.role === 'seller').length;
  const ridersCount = allUsers.filter(u => u.role === 'delivery').length;

  const handleSaveCommission = (storeId) => {
    setEditorError('');
    const rateNum = Number(newRatePercent) / 100;

    if (isNaN(rateNum)) {
      setEditorError('Rate must be a valid number.');
      return;
    }

    // Critical model validation: commission must be between 2% and 5%
    if (rateNum < 0.02 || rateNum > 0.05) {
      setEditorError('Commission rate must be strictly between 2% and 5% (as per business limits).');
      return;
    }

    const updated = updateStoreCommission(storeId, rateNum);
    if (updated) {
      setEditingStoreId(null);
      setNewRatePercent('');
      setDb(getDB());
    } else {
      setEditorError('Failed to update commission rate.');
    }
  };

  const formatPKR = (num) => `PKR ${num.toLocaleString()}`;

  const getOrderStatusBadge = (status) => {
    switch (status) {
      case 'pending': return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'approved': return 'bg-violet-500/20 text-violet-300 border-violet-500/40';
      case 'shipped': return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
      case 'out_for_delivery': return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'delivered': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/40';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 bg-mesh-gradient pb-20 text-slate-100 font-sans">
      
      {/* Header Panel */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-lg">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">AI-Vendor</span>
            <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
              Admin HQ
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
            <button 
              onClick={() => setActiveSubTab('metrics')}
              className={`px-4 py-2 rounded-xl transition-all ${activeSubTab === 'metrics' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              System Metrics
            </button>
            <button 
              onClick={() => setActiveSubTab('stores')}
              className={`px-4 py-2 rounded-xl transition-all ${activeSubTab === 'stores' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Manage Stores
            </button>
            <button 
              onClick={() => setActiveSubTab('users')}
              className={`px-4 py-2 rounded-xl transition-all ${activeSubTab === 'users' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              User Directory
            </button>
            <button 
              onClick={() => setActiveSubTab('ledger')}
              className={`px-4 py-2 rounded-xl transition-all ${activeSubTab === 'ledger' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Financial Ledger
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-white leading-none">{currentUser.name}</p>
              <p className="text-[10px] text-rose-400 mt-1 uppercase font-semibold tracking-wider">Super Administrator</p>
            </div>
            <button 
              onClick={onLogout}
              className="p-2 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-slate-200 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile sub nav */}
      <div className="md:hidden sticky top-16 z-35 bg-slate-950/90 border-b border-slate-900 flex justify-around p-2 text-xs font-bold">
        <button onClick={() => setActiveSubTab('metrics')} className={`p-2 ${activeSubTab === 'metrics' ? 'text-brand-400' : 'text-slate-400'}`}>Metrics</button>
        <button onClick={() => setActiveSubTab('stores')} className={`p-2 ${activeSubTab === 'stores' ? 'text-brand-400' : 'text-slate-400'}`}>Stores</button>
        <button onClick={() => setActiveSubTab('users')} className={`p-2 ${activeSubTab === 'users' ? 'text-brand-400' : 'text-slate-400'}`}>Users</button>
        <button onClick={() => setActiveSubTab('ledger')} className={`p-2 ${activeSubTab === 'ledger' ? 'text-brand-400' : 'text-slate-400'}`}>Ledger</button>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* METRICS & OVERVIEWS */}
        {activeSubTab === 'metrics' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-200">Global Marketplace Status</h3>

            {/* Widgets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Platform Fees */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-rose-500/15 rounded-xl flex items-center justify-center border border-rose-500/25">
                  <DollarSign className="w-6 h-6 text-rose-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Accumulated Platform Fees</p>
                  <h4 className="text-lg font-black text-white mt-1">{formatPKR(totalFeesEarned)}</h4>
                  <p className="text-[9px] text-rose-400 mt-0.5 font-bold">Marketplace Profits</p>
                </div>
              </div>

              {/* Total Volume */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/15 rounded-xl flex items-center justify-center border border-emerald-500/25">
                  <TrendingUp className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Gross Trade Volume (GTV)</p>
                  <h4 className="text-lg font-black text-white mt-1">{formatPKR(totalVolume)}</h4>
                  <p className="text-[9px] text-slate-400 mt-0.5 font-medium">Accumulated sales volume</p>
                </div>
              </div>

              {/* Stores */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-violet-500/15 rounded-xl flex items-center justify-center border border-violet-500/25">
                  <ClipboardList className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Merchant Outlets</p>
                  <h4 className="text-lg font-black text-white mt-1">{allStores.length} Stores</h4>
                  <p className="text-[9px] text-slate-400 mt-0.5 font-medium">Active storefront listings</p>
                </div>
              </div>

              {/* System Accounts */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-sky-500/15 rounded-xl flex items-center justify-center border border-sky-500/25">
                  <Users className="w-6 h-6 text-sky-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Platform Accounts</p>
                  <h4 className="text-lg font-black text-white mt-1">{allUsers.length} Users</h4>
                  <p className="text-[9px] text-slate-400 mt-0.5 font-medium">Synced buyer/seller nodes</p>
                </div>
              </div>

            </div>

            {/* Demographics Ratio Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-2">
                <p className="text-xs text-slate-400 font-bold uppercase">Buyers Node</p>
                <div className="flex justify-between items-baseline">
                  <span className="text-3xl font-black text-white">{buyersCount}</span>
                  <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-bold">
                    Active Consumers
                  </span>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-2">
                <p className="text-xs text-slate-400 font-bold uppercase">Sellers Node</p>
                <div className="flex justify-between items-baseline">
                  <span className="text-3xl font-black text-white">{sellersCount}</span>
                  <span className="text-xs bg-violet-500/10 text-violet-400 px-2.5 py-0.5 rounded-full border border-violet-500/20 font-bold">
                    Active Merchants
                  </span>
                </div>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-2">
                <p className="text-xs text-slate-400 font-bold uppercase">Delivery Dispatch Nodes</p>
                <div className="flex justify-between items-baseline">
                  <span className="text-3xl font-black text-white">{ridersCount}</span>
                  <span className="text-xs bg-sky-500/10 text-sky-400 px-2.5 py-0.5 rounded-full border border-sky-500/20 font-bold">
                    Active Riders
                  </span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* STORES MANAGEMENT */}
        {activeSubTab === 'stores' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-200">Merchant Store Commission Moderators</h3>
            
            {editorError && (
              <p className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs rounded-xl font-bold">
                ⚠️ {editorError}
              </p>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {allStores.map(store => {
                const isEditing = editingStoreId === store.id;
                const merchant = allUsers.find(u => u.id === store.sellerId) || { name: 'Bilal Khan' };

                return (
                  <div key={store.id} className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col justify-between h-56">
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <h4 className="text-sm font-extrabold text-white">{store.storeName}</h4>
                          <p className="text-[10px] text-slate-400 mt-1">Merchant Owner: {merchant.name}</p>
                          <p className="text-[10px] text-slate-400">Category: {store.category} • Grade: ⭐️ {store.rating}</p>
                        </div>
                        
                        <div className="bg-slate-900 border border-slate-850 px-3 py-1.5 rounded-xl text-center shrink-0">
                          <p className="text-[8px] text-slate-500 font-bold uppercase">Current Commission</p>
                          <p className="text-sm font-black text-brand-300 mt-0.5">{(store.commissionRate * 100).toFixed(1)}%</p>
                        </div>
                      </div>

                      <p className="text-[10px] text-slate-500 mt-3 line-clamp-2 leading-relaxed">
                        {store.description}
                      </p>
                    </div>

                    {/* Adjust commission rate */}
                    <div className="pt-4 border-t border-slate-900 mt-3 flex items-center justify-between text-xs">
                      {isEditing ? (
                        <div className="flex items-center gap-2 w-full">
                          <input 
                            type="number"
                            step="0.1"
                            min="2"
                            max="5"
                            placeholder="Rate % (2-5)"
                            value={newRatePercent}
                            onChange={(e) => setNewRatePercent(e.target.value)}
                            className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-white w-28 focus:outline-none focus:border-brand-500 text-xs"
                          />
                          <button
                            onClick={() => handleSaveCommission(store.id)}
                            className="p-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow active:scale-95"
                            title="Save rate"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => { setEditingStoreId(null); setEditorError(''); }}
                            className="p-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded-xl active:scale-95"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="text-[10px] text-slate-500 italic">Adjust commission parameters between 2.0% and 5.0%</span>
                          <button
                            onClick={() => { 
                              setEditingStoreId(store.id); 
                              setNewRatePercent((store.commissionRate * 100).toString());
                              setEditorError('');
                            }}
                            className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-[10px] font-bold text-slate-300 hover:text-white"
                          >
                            <Settings className="w-3.5 h-3.5 text-brand-400" />
                            <span>Adjust Rate</span>
                          </button>
                        </>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* USER DIRECTORY */}
        {activeSubTab === 'users' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-200">System Accounts Directory</h3>

            <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-400">
                  <thead className="bg-slate-900/60 text-slate-500 font-bold uppercase border-b border-slate-850">
                    <tr>
                      <th className="px-6 py-4">Avatar / Username</th>
                      <th className="px-6 py-4">Role Nodes</th>
                      <th className="px-6 py-4">Contact Channels</th>
                      <th className="px-6 py-4">Primary Node City</th>
                      <th className="px-6 py-4">State Hub</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {allUsers.map(user => (
                      <tr key={user.id} className="hover:bg-slate-900/35 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3 font-bold text-white whitespace-nowrap">
                          <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-slate-800 object-cover" />
                          <div>
                            <p>{user.name}</p>
                            <span className="text-[9px] text-slate-500 font-mono font-normal tracking-wide uppercase">{user.id}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 capitalize font-semibold whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 rounded-full border text-[9px] font-extrabold uppercase tracking-wide ${
                            user.role === 'admin' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                            user.role === 'seller' ? 'bg-violet-500/10 text-violet-400 border-violet-500/20' :
                            user.role === 'delivery' ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' :
                            'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p>{user.email}</p>
                          <p className="text-[10px] text-slate-500 mt-0.5">📞 {user.phone}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-300">
                          {user.address.city}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-[10px] text-slate-500">{user.address.state}, Pakistan</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* FINANCIAL AUDIT LEDGER */}
        {activeSubTab === 'ledger' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-200">System Financial Audit Ledger</h3>

            {allOrders.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl">
                <p className="text-slate-500 text-sm">No transaction records generated yet.</p>
              </div>
            ) : (
              <div className="glass-panel rounded-3xl border border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left text-slate-400">
                    <thead className="bg-slate-900/60 text-slate-500 font-bold uppercase border-b border-slate-850">
                      <tr>
                        <th className="px-6 py-4">Transaction Details</th>
                        <th className="px-6 py-4">Buyer Persona</th>
                        <th className="px-6 py-4">Merchant Store</th>
                        <th className="px-6 py-4">Status Node</th>
                        <th className="px-6 py-4 text-right">Platform Fee</th>
                        <th className="px-6 py-4 text-right">Merchant Payout</th>
                        <th className="px-6 py-4 text-right">GTV Volume</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-900">
                      {allOrders.map(order => (
                        <tr key={order.id} className="hover:bg-slate-900/35 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap font-mono font-bold text-brand-300">
                            {order.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-200">
                            {order.buyerName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-semibold text-slate-200">
                            {order.storeName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap font-semibold">
                            <span className={`px-2 py-0.5 rounded border text-[9px] font-bold capitalize ${getOrderStatusBadge(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-rose-400 font-bold">
                            {formatPKR(order.platformFee)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-brand-300 font-bold">
                            {formatPKR(order.sellerEarning)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-emerald-400 font-extrabold">
                            {formatPKR(order.totalAmount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

    </div>
  );
}
