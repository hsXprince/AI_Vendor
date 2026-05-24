// src/components/RiderDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Phone, CreditCard, LogOut, CheckCircle, Navigation, Wallet, Shield } from 'lucide-react';
import { getDB, updateOrderStatus } from '../utils/seedData';

export default function RiderDashboard({ currentUser, onLogout, triggerRefresh }) {
  const [activeSubTab, setActiveSubTab] = useState('requests'); // requests, active, wallet
  const [db, setDb] = useState(getDB());
  const [selectedOrderForMap, setSelectedOrderForMap] = useState(null);
  
  // Simulated map animation state
  const [mapProgress, setMapProgress] = useState(0);
  const [isDriving, setIsDriving] = useState(false);

  // Sync DB
  useEffect(() => {
    setDb(getDB());
  }, [triggerRefresh, activeSubTab]);

  // Handle map animations
  useEffect(() => {
    let interval;
    if (isDriving && mapProgress < 100) {
      interval = setInterval(() => {
        setMapProgress(prev => {
          if (prev >= 100) {
            setIsDriving(false);
            clearInterval(interval);
            return 100;
          }
          return prev + 2.5;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isDriving, mapProgress]);

  const openRequests = db.orders.filter(o => o.status === 'shipped' && !o.riderId);
  const activeDeliveries = db.orders.filter(
    o => o.riderId === currentUser.id && ['shipped', 'out_for_delivery'].includes(o.status)
  );
  const myCompletedDeliveries = db.orders.filter(
    o => o.riderId === currentUser.id && o.status === 'delivered'
  );

  // Delivery rider earnings (say PKR 250 flat per successful delivery)
  const deliveryFeePerOrder = 250;
  const totalEarnings = myCompletedDeliveries.length * deliveryFeePerOrder;

  const handleClaimOrder = (orderId) => {
    // Claim order and update status to shipped (assigning riderId)
    updateOrderStatus(orderId, 'shipped', currentUser);
    setDb(getDB());
    setActiveSubTab('active');
  };

  const handleUpdateStatus = (orderId, newStatus) => {
    updateOrderStatus(orderId, newStatus, currentUser);
    
    // Trigger map simulation resets
    if (newStatus === 'out_for_delivery') {
      setMapProgress(0);
      setIsDriving(true);
    } else if (newStatus === 'delivered') {
      setMapProgress(100);
      setIsDriving(false);
      setSelectedOrderForMap(null);
    }
    
    setDb(getDB());
  };

  const formatPKR = (num) => `PKR ${num.toLocaleString()}`;

  return (
    <div className="min-h-screen bg-slate-950 bg-mesh-gradient pb-20 text-slate-100 font-sans">
      
      {/* Header Navigation */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-lg">
              <Truck className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">AI-Vendor</span>
            <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-500/30">
              Rider Dispatch
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
            <button 
              onClick={() => setActiveSubTab('requests')}
              className={`px-4 py-2 rounded-xl transition-all relative ${activeSubTab === 'requests' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Open Requests
              {openRequests.length > 0 && (
                <span className="absolute -top-1.5 -right-1 bg-sky-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {openRequests.length}
                </span>
              )}
            </button>
            <button 
              onClick={() => setActiveSubTab('active')}
              className={`px-4 py-2 rounded-xl transition-all relative ${activeSubTab === 'active' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Active Deliveries
              {activeDeliveries.length > 0 && (
                <span className="absolute -top-1.5 -right-1 bg-amber-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                  {activeDeliveries.length}
                </span>
              )}
            </button>
            <button 
              onClick={() => setActiveSubTab('wallet')}
              className={`px-4 py-2 rounded-xl transition-all ${activeSubTab === 'wallet' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Rider Wallet
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-white leading-none">{currentUser.name}</p>
              <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold tracking-wider">Lahore Hub</p>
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

      {/* Mobile sub navigation */}
      <div className="md:hidden sticky top-16 z-35 bg-slate-950/90 border-b border-slate-900 flex justify-around p-2 text-xs font-bold">
        <button onClick={() => setActiveSubTab('requests')} className={`p-2 relative ${activeSubTab === 'requests' ? 'text-brand-400' : 'text-slate-400'}`}>
          Requests
          {openRequests.length > 0 && <span className="ml-1 bg-sky-600 text-white px-1.5 py-0.5 rounded-full text-[9px]">{openRequests.length}</span>}
        </button>
        <button onClick={() => setActiveSubTab('active')} className={`p-2 relative ${activeSubTab === 'active' ? 'text-brand-400' : 'text-slate-400'}`}>
          Active
          {activeDeliveries.length > 0 && <span className="ml-1 bg-amber-600 text-white px-1.5 py-0.5 rounded-full text-[9px]">{activeDeliveries.length}</span>}
        </button>
        <button onClick={() => setActiveSubTab('wallet')} className={`p-2 ${activeSubTab === 'wallet' ? 'text-brand-400' : 'text-slate-400'}`}>Wallet</button>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* OPEN REQUESTS */}
        {activeSubTab === 'requests' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-200">Open Shipment Requests (Lahore Area)</h3>

            {openRequests.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl space-y-4">
                <Truck className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-slate-400 text-sm">No shipments are currently ready for pickup. Check back shortly!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {openRequests.map(order => (
                  <div key={order.id} className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-500 font-bold"># {order.id}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-bold uppercase truncate max-w-[150px]">
                          🏪 {order.storeName}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">Delivery to: {order.buyerName}</h4>
                      <p className="text-slate-400 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-rose-500" /> {order.shippingAddress.street}, {order.shippingAddress.city}</p>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 w-full md:w-auto justify-between md:justify-end">
                      <div className="text-right">
                        <p className="text-[10px] text-slate-500 font-bold uppercase">Rider Payout</p>
                        <p className="text-sm font-black text-emerald-400">{formatPKR(deliveryFeePerOrder)}</p>
                      </div>
                      <button
                        onClick={() => handleClaimOrder(order.id)}
                        className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl active:scale-95 transition-all shadow-md shadow-sky-600/10"
                      >
                        Claim Delivery
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ACTIVE DELIVERIES */}
        {activeSubTab === 'active' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Active Deliveries List */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="text-base font-bold text-slate-200">Claimed Consignments</h3>

              {activeDeliveries.length === 0 ? (
                <div className="text-center py-16 glass-panel rounded-3xl">
                  <p className="text-slate-500 text-sm">You have no active shipments in route. Claim some in requests!</p>
                </div>
              ) : (
                activeDeliveries.map(order => {
                  const isShipped = order.status === 'shipped';
                  const isOut = order.status === 'out_for_delivery';

                  return (
                    <div key={order.id} className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
                      
                      {/* Meta header */}
                      <div className="flex justify-between items-start text-xs border-b border-slate-850 pb-3">
                        <div>
                          <span className="font-mono text-slate-500 text-[10px]"># {order.id}</span>
                          <h4 className="font-bold text-white mt-0.5">Seller: {order.storeName}</h4>
                          <p className="text-slate-400 mt-1 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-rose-500" /> {order.shippingAddress.street}, {order.shippingAddress.city}</p>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase tracking-wider ${
                            isShipped ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                          }`}>
                            {order.status.replace(/_/g, ' ')}
                          </span>
                          <p className="text-[10px] text-slate-500 font-bold uppercase mt-2">Delivery: COD / {order.paymentMethod.toUpperCase()}</p>
                        </div>
                      </div>

                      {/* Recipient detail */}
                      <div className="grid grid-cols-2 gap-4 text-[11px] text-slate-400">
                        <div>
                          <p className="font-bold text-slate-500 uppercase">Customer Buyer</p>
                          <p className="text-white font-semibold mt-0.5">{order.buyerName}</p>
                        </div>
                        <div>
                          <p className="font-bold text-slate-500 uppercase">Phone Number</p>
                          <p className="text-brand-300 font-bold mt-0.5">📞 {order.phone}</p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-3 pt-2 justify-end text-xs font-semibold">
                        <button 
                          onClick={() => { setSelectedOrderForMap(order); setMapProgress(0); setIsDriving(false); }}
                          className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl transition-all flex items-center gap-1.5"
                        >
                          <Navigation className="w-3.5 h-3.5 text-brand-400" />
                          <span>View Route Map</span>
                        </button>
                        
                        {isShipped && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, 'out_for_delivery')}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl active:scale-95 transition-all shadow-md shadow-blue-600/10"
                          >
                            Mark Picked Up (Out for Delivery)
                          </button>
                        )}

                        {isOut && (
                          <button
                            onClick={() => handleUpdateStatus(order.id, 'delivered')}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl active:scale-95 transition-all shadow-md shadow-emerald-600/10"
                          >
                            Confirm Delivery & Collect Payment
                          </button>
                        )}
                      </div>

                    </div>
                  );
                })
              )}
            </div>

            {/* Simulated Live Map Tracking Console */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
              <h4 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-brand-400" />
                <span>Simulated Dispatch Map</span>
              </h4>

              {selectedOrderForMap ? (
                <div className="space-y-4 text-xs">
                  <div className="relative h-60 bg-slate-900 rounded-2xl overflow-hidden border border-slate-800/80 bg-mesh-gradient">
                    
                    {/* Simulated visual roads as glowing lines */}
                    <svg className="absolute inset-0 w-full h-full opacity-35" xmlns="http://www.w3.org/2000/svg">
                      <path d="M 30,50 L 150,50 L 150,180 L 280,180" stroke="#8b5cf6" strokeWidth="4" strokeLinecap="round" fill="none" strokeDasharray="6" />
                      <path d="M 150,50 L 250,50 L 250,110 L 280,110" stroke="#64748b" strokeWidth="2" strokeLinecap="round" fill="none" />
                    </svg>

                    {/* Merchant Pin */}
                    <div className="absolute top-[35px] left-[20px] text-center flex flex-col items-center">
                      <span className="text-base leading-none">🏪</span>
                      <span className="text-[8px] bg-slate-950/80 px-1 border border-slate-800 rounded font-semibold text-slate-400 mt-0.5 truncate max-w-[80px]">
                        {selectedOrderForMap.storeName.split(' ')[0]}
                      </span>
                    </div>

                    {/* Buyer Pin */}
                    <div className="absolute bottom-[40px] right-[25px] text-center flex flex-col items-center">
                      <span className="text-base leading-none">🏠</span>
                      <span className="text-[8px] bg-slate-950/80 px-1 border border-slate-800 rounded font-semibold text-emerald-400 mt-0.5">
                        Zain
                      </span>
                    </div>

                    {/* Animated Rider Icon along the road path */}
                    <div 
                      className="absolute text-base transition-all duration-300"
                      style={{
                        left: `${20 + (mapProgress * 2.3)}px`,
                        top: `${35 + (mapProgress * 1.15)}px`,
                        transform: 'translate(-50%, -50%)'
                      }}
                    >
                      🏍️
                    </div>

                    {/* Dispatch overlay coordinates */}
                    <div className="absolute bottom-2 left-2 bg-slate-950/90 px-2.5 py-1.5 rounded-lg border border-slate-850 text-[9px] font-mono text-slate-400">
                      SYS COORD: 31.5204° N, 74.3587° E
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between font-semibold text-slate-400">
                      <span>Trip Progress (Lahore)</span>
                      <span className="text-brand-300 font-bold">{Math.round(mapProgress)}%</span>
                    </div>
                    <div className="w-full bg-slate-900 border border-slate-850 h-2 rounded-full overflow-hidden">
                      <div className="bg-brand-500 h-full transition-all duration-300" style={{ width: `${mapProgress}%` }} />
                    </div>
                  </div>

                  <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 text-[10px] text-slate-400 leading-relaxed">
                    <strong className="text-slate-200">Route Coordinates:</strong> Gulberg III Boulevard to {selectedOrderForMap.shippingAddress.street}, Lahore. {
                      mapProgress === 100 ? 'Rider has arrived at the doorstep!' : 'Rider is driving through Ferozepur Road.'
                    }
                  </div>

                  {mapProgress < 100 && (
                    <button
                      onClick={() => {
                        setMapProgress(0);
                        setIsDriving(true);
                      }}
                      className="w-full py-2 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl active:scale-95 transition-all shadow-md"
                    >
                      {isDriving ? 'Rider is Driving...' : 'Simulate GPS Ride Acceleration'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center py-20 text-slate-500 text-xs">
                  Select "View Route Map" on any claimed delivery to initiate GPS dispatch animations.
                </div>
              )}
            </div>

          </div>
        )}

        {/* RIDER WALLET */}
        {activeSubTab === 'wallet' && (
          <div className="space-y-6">
            
            {/* Wallet Stat */}
            <div className="glass-panel p-8 rounded-3xl border border-slate-800 bg-gradient-to-r from-sky-950/40 to-slate-950 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-sky-500/20 text-sky-400 border border-sky-500/30 rounded-2xl flex items-center justify-center shadow-lg">
                  <Wallet className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rider Balance (Accrued Payouts)</h4>
                  <h2 className="text-3xl font-black text-white mt-1">{formatPKR(totalEarnings)}</h2>
                  <p className="text-[10px] text-slate-500 mt-1 flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-sky-400" /> Settled flat delivery premium of Rs. 250 / order</p>
                </div>
              </div>
              
              <button 
                disabled={totalEarnings === 0}
                className="px-5 py-3 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-800 disabled:text-slate-600 text-white text-xs font-bold rounded-xl transition-all shadow-lg active:scale-95"
              >
                Withdraw to EasyPaisa Wallet
              </button>
            </div>

            {/* Delivery ledger */}
            <div>
              <h3 className="text-sm font-bold text-slate-200 mb-4">Completed Delivery Logs</h3>
              
              {myCompletedDeliveries.length === 0 ? (
                <div className="text-center py-12 glass-panel rounded-3xl">
                  <p className="text-slate-500 text-xs">No completed delivery payouts recorded yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myCompletedDeliveries.map((delivery, index) => (
                    <div key={index} className="glass-panel px-5 py-3.5 rounded-2xl border border-slate-800 flex justify-between items-center text-xs">
                      <div>
                        <span className="font-mono text-slate-500 text-[10px]"># {delivery.id}</span>
                        <h4 className="font-bold text-white mt-0.5">Delivered to: {delivery.buyerName}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5">Sourced from: {delivery.storeName}</p>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[9px] font-bold text-emerald-400 uppercase">
                          Delivered Successfully
                        </span>
                        <p className="font-bold text-white mt-2">Payout: {formatPKR(deliveryFeePerOrder)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

      </main>

    </div>
  );
}
