// src/components/SellerDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, ShoppingBag, Plus, Trash2, Edit2, LogOut, CheckCircle, 
  DollarSign, Percent, Box, RefreshCw, X, TrendingUp, Bell 
} from 'lucide-react';
import { getDB, createProduct, deleteProduct, updateOrderStatus } from '../utils/seedData';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function SellerDashboard({ currentUser, onLogout, triggerRefresh }) {
  const [activeSubTab, setActiveSubTab] = useState('analytics'); // analytics, products, orders, notifications
  const [db, setDb] = useState(getDB());
  const [showAddForm, setShowAddForm] = useState(false);
  
  // New Product Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDiscountPrice, setNewDiscountPrice] = useState('');
  const [newCategory, setNewCategory] = useState('Electronics');
  const [newStock, setNewStock] = useState('20');
  const [newSku, setNewSku] = useState('');
  const [newImgUrl, setNewImgUrl] = useState('');
  const [formError, setFormError] = useState('');

  // Sync DB on refresh
  useEffect(() => {
    setDb(getDB());
  }, [triggerRefresh, activeSubTab]);

  const sellerStore = db.stores.find(s => s.sellerId === currentUser.id) || db.stores[0];
  const myProducts = db.products.filter(p => p.storeId === sellerStore.id);
  const myOrders = db.orders.filter(o => o.storeId === sellerStore.id);
  const myNotifications = db.notifications.filter(n => n.userId === currentUser.id);

  // Stats Calculations
  const deliveredOrders = myOrders.filter(o => o.status === 'delivered');
  const totalEarnings = deliveredOrders.reduce((sum, o) => sum + o.sellerEarning, 0);
  const activeOrdersCount = myOrders.filter(o => o.status !== 'delivered').length;
  
  // Recharts Chart Data (Sales Earnings Timeline)
  const chartData = myOrders
    .filter(o => o.status === 'delivered')
    .slice().reverse() // chronological
    .map(o => ({
      name: o.id.replace('ord_pk_', '#'),
      earnings: o.sellerEarning,
      total: o.totalAmount
    }));

  // Fallback if no delivered orders yet for chart visual
  const chartDataToShow = chartData.length > 0 ? chartData : [
    { name: 'Start', earnings: 0, total: 0 },
    { name: 'Seed 1', earnings: 1500, total: 1600 },
    { name: 'Seed 2', earnings: 3648, total: 3800 }
  ];

  // Create Product handler
  const handleCreateProduct = (e) => {
    e.preventDefault();
    setFormError('');

    if (!newTitle || !newDesc || !newPrice || !newSku) {
      setFormError('Please fill in all required fields.');
      return;
    }

    const priceNum = Number(newPrice);
    const discountNum = newDiscountPrice ? Number(newDiscountPrice) : priceNum;

    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError('Regular price must be a positive number.');
      return;
    }

    // Critical model validation: discountPrice must be less than or equal to price
    if (discountNum > priceNum) {
      setFormError('Discount price must be less than or equal to regular price.');
      return;
    }

    const created = createProduct(currentUser.id, {
      title: newTitle,
      description: newDesc,
      price: priceNum,
      discountPrice: discountNum,
      category: newCategory,
      stock: Number(newStock),
      sku: newSku,
      imageUrl: newImgUrl || undefined
    });

    if (created) {
      // Clear form
      setNewTitle('');
      setNewDesc('');
      setNewPrice('');
      setNewDiscountPrice('');
      setNewStock('20');
      setNewSku('');
      setNewImgUrl('');
      setShowAddForm(false);
      
      // Update local state
      setDb(getDB());
    } else {
      setFormError('Error creating product. Please verify your store configuration.');
    }
  };

  const handleDeleteProduct = (id) => {
    if (window.confirm('Are you sure you want to delete this product listing?')) {
      deleteProduct(id);
      setDb(getDB());
    }
  };

  const handleUpdateStatus = (orderId, newStatus) => {
    updateOrderStatus(orderId, newStatus);
    setDb(getDB());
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
              <ClipboardList className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">AI-Vendor</span>
            <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-400 border border-brand-500/30">
              Seller Dashboard
            </span>
          </div>

          {/* Navigation Tab */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
            <button 
              onClick={() => setActiveSubTab('analytics')}
              className={`px-4 py-2 rounded-xl transition-all ${activeSubTab === 'analytics' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Analytics
            </button>
            <button 
              onClick={() => setActiveSubTab('products')}
              className={`px-4 py-2 rounded-xl transition-all ${activeSubTab === 'products' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              My Products
            </button>
            <button 
              onClick={() => setActiveSubTab('orders')}
              className={`px-4 py-2 rounded-xl transition-all relative ${activeSubTab === 'orders' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Orders Fulfillment
              {activeOrdersCount > 0 && (
                <span className="absolute -top-1.5 -right-1 bg-amber-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {activeOrdersCount}
                </span>
              )}
            </button>
            <button 
              onClick={() => setActiveSubTab('notifications')}
              className={`px-4 py-2 rounded-xl transition-all relative ${activeSubTab === 'notifications' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Bell className="w-4 h-4" />
              {myNotifications.some(n => !n.isRead) && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-white leading-none">{sellerStore?.storeName}</p>
              <p className="text-[10px] text-slate-500 mt-1 uppercase font-semibold tracking-wider">
                Category: {sellerStore?.category}
              </p>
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

      {/* Mobile Nav */}
      <div className="md:hidden sticky top-16 z-35 bg-slate-950/90 border-b border-slate-900 flex justify-around p-2 text-xs font-bold">
        <button onClick={() => setActiveSubTab('analytics')} className={`p-2 ${activeSubTab === 'analytics' ? 'text-brand-400' : 'text-slate-400'}`}>Analytics</button>
        <button onClick={() => setActiveSubTab('products')} className={`p-2 ${activeSubTab === 'products' ? 'text-brand-400' : 'text-slate-400'}`}>Products</button>
        <button onClick={() => setActiveSubTab('orders')} className={`p-2 relative ${activeSubTab === 'orders' ? 'text-brand-400' : 'text-slate-400'}`}>
          Orders
          {activeOrdersCount > 0 && <span className="ml-1 bg-amber-600 text-white px-1.5 py-0.5 rounded-full text-[9px]">{activeOrdersCount}</span>}
        </button>
        <button onClick={() => setActiveSubTab('notifications')} className={`p-2 relative ${activeSubTab === 'notifications' ? 'text-brand-400' : 'text-slate-400'}`}>
          Alerts
          {myNotifications.some(n=>!n.isRead) && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500" />}
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* ANALYTICS OVERVIEW */}
        {activeSubTab === 'analytics' && (
          <div className="space-y-6">
            
            {/* Store Information Card */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h2 className="text-xl font-extrabold text-white">{sellerStore?.storeName}</h2>
                <p className="text-xs text-slate-400 mt-1 max-w-xl leading-relaxed">
                  {sellerStore?.description}
                </p>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 text-xs shrink-0 flex items-center gap-3">
                <Percent className="w-8 h-8 text-brand-400 bg-brand-500/10 p-1.5 rounded-xl border border-brand-500/20" />
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Store Commission</p>
                  <p className="text-base font-black text-brand-300 mt-0.5">{(sellerStore?.commissionRate * 100).toFixed(1)}%</p>
                </div>
              </div>
            </div>

            {/* Key Widgets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Earnings */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-500/15 rounded-xl flex items-center justify-center border border-emerald-500/25">
                  <DollarSign className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Net Store Revenue</p>
                  <h4 className="text-lg font-black text-white mt-1">{formatPKR(totalEarnings)}</h4>
                  <p className="text-[9px] text-emerald-400 mt-0.5 font-bold">Paid Out via JazzCash</p>
                </div>
              </div>

              {/* Active Orders */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-amber-500/15 rounded-xl flex items-center justify-center border border-amber-500/25">
                  <ClipboardList className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Shipments</p>
                  <h4 className="text-lg font-black text-white mt-1">{activeOrdersCount}</h4>
                  <p className="text-[9px] text-slate-400 mt-0.5 font-medium">Require action to ship</p>
                </div>
              </div>

              {/* Total Products */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-violet-500/15 rounded-xl flex items-center justify-center border border-violet-500/25">
                  <Box className="w-6 h-6 text-violet-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Active Catalog</p>
                  <h4 className="text-lg font-black text-white mt-1">{myProducts.length} Listings</h4>
                  <p className="text-[9px] text-slate-400 mt-0.5 font-medium">Items synced in search</p>
                </div>
              </div>

              {/* Store Performance */}
              <div className="glass-panel p-6 rounded-2xl border border-slate-800 flex items-center gap-4">
                <div className="w-12 h-12 bg-brand-500/15 rounded-xl flex items-center justify-center border border-brand-500/25">
                  <TrendingUp className="w-6 h-6 text-brand-400" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Store Grade</p>
                  <h4 className="text-lg font-black text-white mt-1">⭐️ {sellerStore?.rating} / 5.0</h4>
                  <p className="text-[9px] text-brand-400 mt-0.5 font-bold">Excellent customer score</p>
                </div>
              </div>

            </div>

            {/* Sales Chart (Recharts) */}
            <div className="glass-panel p-6 rounded-3xl border border-slate-800">
              <h3 className="text-sm font-bold text-slate-200 mb-6 flex items-center gap-2">
                <span>Revenue Performance Timeline (Delivered Sales)</span>
              </h3>
              
              <div className="h-72 w-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartDataToShow}>
                    <defs>
                      <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }} />
                    <Area type="monotone" dataKey="earnings" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorEarnings)" strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeSubTab === 'products' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-bold text-slate-200">Catalog Inventory</h3>
              <button 
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl active:scale-95 transition-all shadow-lg shadow-brand-600/10"
              >
                <Plus className="w-4 h-4" />
                <span>Add Product Listing</span>
              </button>
            </div>

            {myProducts.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl space-y-4">
                <Box className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-slate-400 text-sm">No products in your catalog. List one now!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {myProducts.map(product => (
                  <div key={product.id} className="glass-card rounded-2xl overflow-hidden relative flex flex-col justify-between border border-slate-800">
                    <div>
                      {/* Image */}
                      <div className="aspect-square relative overflow-hidden bg-slate-900">
                        <img src={product.images[0]} alt={product.title} className="w-full h-full object-cover" />
                        <span className="absolute top-3 left-3 bg-slate-950/80 px-2 py-0.5 border border-slate-850 rounded text-[9px] font-mono text-slate-400">
                          {product.sku}
                        </span>
                        
                        {/* Delete action button overlay */}
                        <button 
                          onClick={() => handleDeleteProduct(product.id)}
                          className="absolute top-3 right-3 p-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-200"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-xs font-bold text-white line-clamp-1">{product.title}</h4>
                          <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wide shrink-0 ${
                            product.stock > 5 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            Qty: {product.stock}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 line-clamp-2 h-7 leading-relaxed">{product.description}</p>
                      </div>
                    </div>

                    {/* Footer rates */}
                    <div className="p-4 pt-0 border-t border-slate-900 flex items-center justify-between mt-2">
                      <div className="text-xs">
                        <p className="text-[9px] text-slate-500 font-bold uppercase">Base / Promo Price</p>
                        <div className="flex items-baseline gap-1 mt-0.5">
                          <span className="font-extrabold text-white text-sm">{formatPKR(product.discountPrice)}</span>
                          {product.discountPrice < product.price && (
                            <span className="text-[10px] text-slate-500 line-through">{formatPKR(product.price)}</span>
                          )}
                        </div>
                      </div>
                      
                      {/* Delete */}
                      <button 
                        onClick={() => handleDeleteProduct(product.id)}
                        className="p-2 hover:bg-rose-600/20 text-rose-400 border border-transparent hover:border-rose-500/30 rounded-xl transition-all"
                        title="Delete product"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ORDERS SUB TAB */}
        {activeSubTab === 'orders' && (
          <div>
            <h3 className="text-base font-bold text-slate-200 mb-6">Customer Shipments Fulfillment</h3>

            {myOrders.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl space-y-4">
                <ClipboardList className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-slate-400 text-sm">No customer orders have been received yet.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {myOrders.map(order => {
                  const isPending = order.status === 'pending';
                  const isApproved = order.status === 'approved';

                  return (
                    <div key={order.id} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
                      
                      {/* Meta header */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3 text-xs">
                        <div>
                          <p className="font-mono text-slate-500 text-[10px]">ORDER ID: {order.id}</p>
                          <h4 className="font-bold text-white mt-1">Recipient Buyer: {order.buyerName}</h4>
                          <p className="text-[10px] text-slate-400">Ship to: {order.shippingAddress.street}, {order.shippingAddress.city} • Phone: {order.phone}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold capitalize ${getOrderStatusBadge(order.status)}`}>
                            {order.status.replace(/_/g, ' ')}
                          </span>
                          <span className="font-bold text-brand-300">Earnings: {formatPKR(order.sellerEarning)}</span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-400">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 flex justify-between">
                              <span className="font-semibold truncate pr-2">{item.title}</span>
                              <span className="text-slate-300 shrink-0">Qty: {item.qty}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Triggers */}
                      {(isPending || isApproved) && (
                        <div className="pt-2 flex justify-end gap-3 text-xs">
                          {isPending && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, 'approved')}
                              className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white font-bold rounded-xl active:scale-95 transition-all shadow-md shadow-violet-600/10"
                            >
                              Approve Order & Pack
                            </button>
                          )}
                          {isApproved && (
                            <button
                              onClick={() => handleUpdateStatus(order.id, 'shipped')}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl active:scale-95 transition-all shadow-md shadow-emerald-600/10"
                            >
                              Ready for Delivery Rider (Ship)
                            </button>
                          )}
                        </div>
                      )}

                      {/* Rider Claim state info */}
                      {order.riderName && (
                        <div className="text-[10px] text-slate-500 font-bold bg-slate-900/30 p-2.5 rounded-xl border border-slate-900/60 flex items-center gap-2">
                          <span>🏍️ Delivery assigned to:</span>
                          <span className="text-sky-400">{order.riderName}</span>
                          <span>• Status in route:</span>
                          <span className="text-slate-400 capitalize">{order.status.replace(/_/g, ' ')}</span>
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeSubTab === 'notifications' && (
          <div>
            <h3 className="text-base font-bold text-slate-200 mb-6">Store Notifications & Alerts</h3>

            {myNotifications.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl space-y-4">
                <Bell className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-slate-400 text-sm">No merchant alerts generated.</p>
              </div>
            ) : (
              <div className="space-y-4 max-w-2xl mx-auto">
                {myNotifications.map((notif, index) => (
                  <div key={index} className={`p-4 rounded-2xl border flex gap-4 transition-all duration-300 ${
                    notif.isRead ? 'glass-panel border-slate-800' : 'bg-brand-600/10 border-brand-500/40 shadow-lg shadow-brand-500/10'
                  }`}>
                    <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 text-sm">
                      ⚡
                    </div>
                    <div className="flex-1 min-w-0 text-xs">
                      <h4 className="font-bold text-white flex items-center justify-between">
                        <span>{notif.title}</span>
                        <span className="text-[10px] text-slate-500 font-normal">{new Date(notif.createdAt).toLocaleTimeString()}</span>
                      </h4>
                      <p className="text-slate-400 mt-1 leading-relaxed">{notif.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Add Product Modal Form */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in font-sans">
          <div className="glass-panel w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl relative border border-slate-700/60">
            
            <button 
              onClick={() => setShowAddForm(false)} 
              className="absolute top-4 right-4 z-10 p-2 bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full border border-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="border-b border-slate-850 pb-3">
                <h3 className="text-lg font-extrabold text-white">Create Product Listing</h3>
                <p className="text-xs text-slate-400 mt-0.5">Submit custom inventory to the searchable buyer catalog.</p>
              </div>

              {formError && (
                <p className="p-2.5 bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs rounded-xl font-semibold">
                  ⚠️ {formError}
                </p>
              )}

              <form onSubmit={handleCreateProduct} className="space-y-4 text-xs font-semibold">
                
                <div>
                  <label className="block text-slate-400 mb-1">Product Title *</label>
                  <input 
                    type="text" required placeholder="e.g. Wireless Noise Canceling Earbuds"
                    value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Product Description *</label>
                  <textarea 
                    required rows="3" placeholder="Explain sound drivers, wireless charging specs, load-shedding features..."
                    value={newDesc} onChange={(e) => setNewDesc(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Regular Price (PKR) *</label>
                    <input 
                      type="number" required placeholder="4500"
                      value={newPrice} onChange={(e) => setNewPrice(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Discount Price (PKR)</label>
                    <input 
                      type="number" placeholder="Leave empty for regular price"
                      value={newDiscountPrice} onChange={(e) => setNewDiscountPrice(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Stock Level *</label>
                    <input 
                      type="number" required placeholder="20"
                      value={newStock} onChange={(e) => setNewStock(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">SKU Identification *</label>
                    <input 
                      type="text" required placeholder="EL-EAR-ANC-01"
                      value={newSku} onChange={(e) => setNewSku(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1">Category</label>
                    <select 
                      value={newCategory} onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-500 cursor-pointer"
                    >
                      <option value="Electronics">Electronics</option>
                      <option value="Grocery">Grocery</option>
                      <option value="Fashion">Fashion</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Product Image URL</label>
                    <input 
                      type="text" placeholder="https://images.unsplash.com/..."
                      value={newImgUrl} onChange={(e) => setNewImgUrl(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-brand-500"
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full py-3 bg-brand-600 hover:bg-brand-500 text-white font-bold rounded-xl mt-4 active:scale-95 transition-all shadow-lg shadow-brand-500/20"
                >
                  Create and Synchronize Catalog
                </button>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
