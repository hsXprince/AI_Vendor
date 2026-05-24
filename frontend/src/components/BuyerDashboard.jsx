// src/components/BuyerDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Search, Filter, ShoppingCart, User, LogOut, CheckCircle, 
  MapPin, Phone, CreditCard, ChevronRight, X, Star, ThumbsUp, Bell, Clock 
} from 'lucide-react';
import { getDB, placeOrder, addReview } from '../utils/seedData';

export default function BuyerDashboard({ currentUser, onLogout, triggerRefresh }) {
  const [activeTab, setActiveTab] = useState('shop'); // shop, cart, orders, notifications
  const [db, setDb] = useState(getDB());
  const [cart, setCart] = useState([]);
  
  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState(10000);
  
  // Selected Product for Details Modal
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  // Checkout Form
  const [checkoutStreet, setCheckoutStreet] = useState(currentUser.address.street || '');
  const [checkoutCity, setCheckoutCity] = useState(currentUser.address.city || 'Lahore');
  const [checkoutPhone, setCheckoutPhone] = useState(currentUser.phone || '');
  const [paymentMethod, setPaymentMethod] = useState('jazzcash');
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const [orderIdsPlaced, setOrderIdsPlaced] = useState([]);

  // Sync DB on triggerRefresh
  useEffect(() => {
    setDb(getDB());
  }, [triggerRefresh, activeTab]);

  // Cart operations
  const addToCart = (product, e) => {
    if (e) e.stopPropagation();
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.qty >= product.stock) {
        alert(`Sorry, only ${product.stock} items are in stock.`);
        return;
      }
      setCart(cart.map(item => item.id === product.id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const updateCartQty = (id, change) => {
    const item = cart.find(i => i.id === id);
    const product = db.products.find(p => p.id === id);
    
    if (change > 0 && item.qty >= product.stock) {
      alert("Cannot add more. Out of stock!");
      return;
    }

    const updated = cart.map(i => {
      if (i.id === id) {
        const newQty = i.qty + change;
        return newQty > 0 ? { ...i, qty: newQty } : null;
      }
      return i;
    }).filter(Boolean);
    
    setCart(updated);
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  // Checkout handler
  const handleCheckout = (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // Phone validation
    const phoneRegex = /^((\+92)|(0092))?3\d{9}$|^03\d{9}$/;
    if (!phoneRegex.test(checkoutPhone)) {
      alert('Please enter a valid Pakistani mobile number (e.g., 03211234567).');
      return;
    }

    const shippingAddress = {
      street: checkoutStreet,
      city: checkoutCity,
      state: checkoutCity === 'Karachi' ? 'Sindh' : checkoutCity === 'Islamabad' ? 'Islamabad Capital Territory' : 'Punjab',
      postalCode: checkoutCity === 'Lahore' ? '54000' : checkoutCity === 'Karachi' ? '75000' : '44000',
      country: 'Pakistan'
    };

    const placed = placeOrder(
      currentUser.id,
      currentUser.name,
      checkoutPhone,
      shippingAddress,
      cart,
      paymentMethod
    );

    setOrderIdsPlaced(placed.map(o => o.id));
    setCart([]);
    setCheckoutSuccess(true);
    setDb(getDB());
  };

  // Submit product review
  const handleAddReview = (e) => {
    e.preventDefault();
    setReviewError('');

    if (!reviewComment.trim()) {
      setReviewError('Please write some feedback.');
      return;
    }

    const newReview = addReview(selectedProduct.id, currentUser.name, reviewRating, reviewComment);
    if (newReview) {
      setReviewComment('');
      setReviewRating(5);
      const updatedDB = getDB();
      setDb(updatedDB);
      // Update local product details
      setSelectedProduct(updatedDB.products.find(p => p.id === selectedProduct.id));
    }
  };

  // Computed Values
  const categories = ['All', 'Electronics', 'Grocery', 'Fashion'];
  
  const filteredProducts = db.products.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesPrice = p.discountPrice <= priceRange;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const cartTotal = cart.reduce((sum, item) => sum + (item.discountPrice * item.qty), 0);
  const myOrders = db.orders.filter(o => o.buyerId === currentUser.id);
  const myNotifications = db.notifications.filter(n => n.userId === currentUser.id);

  // Platform fee logic (groups items in cart by store commission to show fees)
  const calculatedPlatformFee = cart.reduce((sum, item) => {
    const store = db.stores.find(s => s.id === item.storeId) || { commissionRate: 0.04 };
    return sum + Math.round(item.discountPrice * item.qty * store.commissionRate);
  }, 0);

  const formatPKR = (num) => `PKR ${num.toLocaleString()}`;

  const getStatusColor = (status) => {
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
      
      {/* Top Banner Navigation */}
      <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center shadow-lg">
              <ShoppingBag className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-black tracking-tight text-white">AI-Vendor</span>
            <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              Buyer Portal
            </span>
          </div>

          {/* Tab Navigation */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-semibold">
            <button 
              onClick={() => { setActiveTab('shop'); setCheckoutSuccess(false); }}
              className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'shop' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Shop
            </button>
            <button 
              onClick={() => { setActiveTab('cart'); setCheckoutSuccess(false); }}
              className={`px-4 py-2 rounded-xl transition-all relative ${activeTab === 'cart' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Cart
              {cart.length > 0 && (
                <span className="absolute -top-1.5 -right-1 bg-brand-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold animate-pulse">
                  {cart.reduce((s, i) => s + i.qty, 0)}
                </span>
              )}
            </button>
            <button 
              onClick={() => { setActiveTab('orders'); setCheckoutSuccess(false); }}
              className={`px-4 py-2 rounded-xl transition-all ${activeTab === 'orders' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Track Orders
            </button>
            <button 
              onClick={() => { setActiveTab('notifications'); setCheckoutSuccess(false); }}
              className={`px-4 py-2 rounded-xl transition-all relative ${activeTab === 'notifications' ? 'bg-slate-800/80 text-brand-300 border border-slate-700/50' : 'text-slate-400 hover:text-slate-200'}`}
            >
              <Bell className="w-4 h-4" />
              {myNotifications.some(n => !n.isRead) && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          </nav>

          {/* User Profile */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <img 
                src={currentUser.avatar} 
                alt={currentUser.name} 
                className="w-8 h-8 rounded-full border border-slate-800 object-cover" 
              />
              <span className="hidden sm:inline text-xs font-bold text-slate-300 truncate max-w-[100px]">
                {currentUser.name}
              </span>
            </div>
            <button 
              onClick={onLogout}
              title="Logout"
              className="p-2 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-slate-200 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Top Sub-nav */}
      <div className="md:hidden sticky top-16 z-35 bg-slate-950/90 border-b border-slate-900 flex justify-around p-2 text-xs font-bold">
        <button onClick={() => { setActiveTab('shop'); setCheckoutSuccess(false); }} className={`p-2 ${activeTab === 'shop' ? 'text-brand-400' : 'text-slate-400'}`}>Shop</button>
        <button onClick={() => { setActiveTab('cart'); setCheckoutSuccess(false); }} className={`p-2 relative ${activeTab === 'cart' ? 'text-brand-400' : 'text-slate-400'}`}>
          Cart
          {cart.length > 0 && <span className="ml-1 bg-brand-600 text-white px-1.5 py-0.5 rounded-full text-[9px]">{cart.reduce((s,i)=>s+i.qty,0)}</span>}
        </button>
        <button onClick={() => { setActiveTab('orders'); setCheckoutSuccess(false); }} className={`p-2 ${activeTab === 'orders' ? 'text-brand-400' : 'text-slate-400'}`}>Orders</button>
        <button onClick={() => { setActiveTab('notifications'); setCheckoutSuccess(false); }} className={`p-2 relative ${activeTab === 'notifications' ? 'text-brand-400' : 'text-slate-400'}`}>
          Notifications
          {myNotifications.some(n=>!n.isRead) && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500" />}
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        
        {/* SHOP TAB */}
        {activeTab === 'shop' && (
          <div className="space-y-6">
            
            {/* Elegant Hero Banner */}
            <div className="relative rounded-3xl overflow-hidden glass-panel p-8 sm:p-12 bg-gradient-to-r from-brand-900/60 to-slate-900 border border-brand-500/20">
              <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-20 bg-cover bg-center hidden md:block" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=600&q=80')" }} />
              <div className="relative z-10 max-w-lg space-y-4">
                <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase bg-brand-500/30 text-brand-300 border border-brand-400/20 tracking-wider">
                  🎉 SHAHI SUMMER BAZAAR
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Premium Goods, <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-emerald-400">AI-Powered Sentiment Recommendations.</span>
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Browse products with live customer sentiment ratings and authentic local sellers across Punjab and Sindh.
                </p>
                <div className="pt-2">
                  <button 
                    onClick={() => setSelectedCategory('Electronics')}
                    className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-brand-600/30 active:scale-95 transition-all"
                  >
                    Explore Smart Gadgets
                  </button>
                </div>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="glass-panel p-4 rounded-2xl flex flex-col lg:flex-row items-center justify-between gap-4">
              {/* Search */}
              <div className="relative w-full lg:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="text"
                  placeholder="Search products, sellers, categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors text-white"
                />
              </div>

              {/* Controls */}
              <div className="flex flex-wrap items-center justify-end gap-3 w-full lg:w-auto">
                {/* Category Toggles */}
                <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg transition-all ${selectedCategory === cat ? 'bg-brand-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Price Slider */}
                <div className="flex items-center gap-3 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800 text-xs">
                  <span className="text-slate-400 font-semibold">Max Price:</span>
                  <input 
                    type="range" 
                    min="500" 
                    max="10000" 
                    step="500" 
                    value={priceRange} 
                    onChange={(e) => setPriceRange(Number(e.target.value))}
                    className="w-24 accent-brand-500 cursor-pointer"
                  />
                  <span className="text-brand-300 font-bold">{formatPKR(priceRange)}</span>
                </div>
              </div>
            </div>

            {/* Product Grid */}
            <div>
              <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                <span>Trending Marketplace Offers</span>
                <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{filteredProducts.length} Items</span>
              </h3>

              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 glass-panel rounded-3xl">
                  <p className="text-slate-500 text-sm">No products match your filters. Try checking other categories or clearing your search.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredProducts.map(product => {
                    const store = db.stores.find(s => s.id === product.storeId);
                    const isOutOfStock = product.stock === 0;

                    return (
                      <div 
                        key={product.id}
                        onClick={() => setSelectedProduct(product)}
                        className="glass-card rounded-2xl overflow-hidden cursor-pointer group relative flex flex-col justify-between"
                      >
                        <div>
                          {/* Image */}
                          <div className="relative aspect-square overflow-hidden bg-slate-900">
                            <img 
                              src={product.images[0]} 
                              alt={product.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {/* AI sentiment highlights */}
                            {product.sentimentStats && product.sentimentStats.positive >= 80 && (
                              <span className="absolute top-3 left-3 px-2 py-0.5 bg-emerald-500 text-slate-950 text-[9px] font-extrabold uppercase rounded-full shadow-lg">
                                AI Recommended (Highly Positive)
                              </span>
                            )}
                            {isOutOfStock && (
                              <div className="absolute inset-0 bg-slate-950/80 flex items-center justify-center">
                                <span className="px-3 py-1.5 bg-rose-600/90 text-white text-xs font-bold rounded-lg uppercase tracking-wider">Out of Stock</span>
                              </div>
                            )}
                          </div>

                          {/* Info */}
                          <div className="p-4 space-y-2">
                            <p className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">{product.category}</p>
                            <h4 className="text-sm font-bold text-slate-100 line-clamp-1 group-hover:text-brand-300 transition-colors">
                              {product.title}
                            </h4>
                            <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed h-8">
                              {product.description}
                            </p>

                            {/* Store Rating & Sentiment */}
                            <div className="flex items-center justify-between text-[10px] text-slate-400">
                              <span className="font-semibold text-slate-300 truncate max-w-[120px]">🏪 {store?.storeName}</span>
                              <div className="flex items-center gap-0.5 text-amber-400">
                                <Star className="w-3 h-3 fill-amber-400" />
                                <span className="font-bold">{product.rating}</span>
                                <span className="text-[9px] text-slate-500">({product.reviewsCount})</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Price & Buy Button */}
                        <div className="p-4 pt-0 border-t border-slate-900/60 mt-2 flex items-center justify-between">
                          <div>
                            {product.discountPrice < product.price ? (
                              <div className="space-y-0.5">
                                <p className="text-xs text-slate-500 line-through leading-none">{formatPKR(product.price)}</p>
                                <p className="text-sm font-extrabold text-emerald-400 leading-none">{formatPKR(product.discountPrice)}</p>
                              </div>
                            ) : (
                              <p className="text-sm font-extrabold text-slate-200">{formatPKR(product.price)}</p>
                            )}
                          </div>
                          <button
                            disabled={isOutOfStock}
                            onClick={(e) => addToCart(product, e)}
                            className="p-2.5 bg-brand-600 hover:bg-brand-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-xl transition-colors active:scale-95 shadow-md shadow-brand-600/10"
                          >
                            <ShoppingCart className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CART TAB */}
        {activeTab === 'cart' && (
          <div>
            <h3 className="text-lg font-bold text-slate-200 mb-6">Shopping Basket</h3>

            {cart.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl space-y-4">
                <ShoppingCart className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-slate-400 text-sm">Your basket is empty. Add products from the Shop tab!</p>
                <button 
                  onClick={() => setActiveTab('shop')} 
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl"
                >
                  Go to Shop
                </button>
              </div>
            ) : checkoutSuccess ? (
              <div className="max-w-md mx-auto text-center py-16 glass-panel rounded-3xl space-y-6 p-6 border border-emerald-500/20">
                <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
                  <CheckCircle className="w-8 h-8 animate-bounce" />
                </div>
                <h4 className="text-xl font-bold text-white">Order Confirmed! 🎉</h4>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Your order has been split and sent to the merchants. Order IDs placed: <br />
                  <strong className="text-brand-300 font-mono text-sm tracking-wide">{orderIdsPlaced.join(', ')}</strong>
                </p>
                <p className="text-xs text-slate-400">
                  The merchants in Lahore/Karachi will package your items. You can live track their status under the "Track Orders" panel.
                </p>
                <div className="flex gap-3 justify-center">
                  <button 
                    onClick={() => { setActiveTab('orders'); setCheckoutSuccess(false); }} 
                    className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold rounded-xl"
                  >
                    Track Live Shipment
                  </button>
                  <button 
                    onClick={() => { setActiveTab('shop'); setCheckoutSuccess(false); }} 
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                {/* Cart Items List */}
                <div className="lg:col-span-2 space-y-4">
                  {cart.map(item => (
                    <div key={item.id} className="glass-panel p-4 rounded-2xl flex items-center justify-between gap-4 border border-slate-800">
                      <img src={item.images[0]} alt={item.title} className="w-16 h-16 rounded-xl object-cover shrink-0 bg-slate-900 border border-slate-800" />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-white truncate">{item.title}</h4>
                        <p className="text-xs text-slate-400">Category: {item.category}</p>
                        <p className="text-xs font-semibold text-emerald-400 mt-1">{formatPKR(item.discountPrice)}</p>
                      </div>
                      
                      {/* Quantity adjusting */}
                      <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg p-1">
                        <button onClick={() => updateCartQty(item.id, -1)} className="w-6 h-6 flex items-center justify-center hover:bg-slate-800 rounded text-slate-300 font-bold text-xs">-</button>
                        <span className="text-xs font-bold text-white w-6 text-center">{item.qty}</span>
                        <button onClick={() => updateCartQty(item.id, 1)} className="w-6 h-6 flex items-center justify-center hover:bg-slate-800 rounded text-slate-300 font-bold text-xs">+</button>
                      </div>

                      {/* Remove Button */}
                      <button onClick={() => removeFromCart(item.id)} className="p-2 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Checkout Summary Form */}
                <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
                  <h4 className="text-sm font-bold text-slate-200 border-b border-slate-800 pb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-brand-400" />
                    <span>Checkout Summary</span>
                  </h4>

                  <form onSubmit={handleCheckout} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Shipping Address</label>
                      <input 
                        type="text"
                        required
                        value={checkoutStreet}
                        onChange={(e) => setCheckoutStreet(e.target.value)}
                        placeholder="Street Address, Block..."
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-500"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">City</label>
                      <select 
                        value={checkoutCity}
                        onChange={(e) => setCheckoutCity(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-500"
                      >
                        <option value="Lahore">Lahore</option>
                        <option value="Karachi">Karachi</option>
                        <option value="Islamabad">Islamabad</option>
                        <option value="Rawalpindi">Rawalpindi</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1 font-semibold">Recipient Phone</label>
                      <input 
                        type="text"
                        required
                        value={checkoutPhone}
                        onChange={(e) => setCheckoutPhone(e.target.value)}
                        placeholder="e.g. 03211234567"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-500"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-400 mb-2 font-semibold">Payment Method</label>
                      <div className="grid grid-cols-3 gap-2">
                        <button 
                          type="button"
                          onClick={() => setPaymentMethod('jazzcash')}
                          className={`p-2 rounded-xl border font-bold text-[10px] text-center ${paymentMethod === 'jazzcash' ? 'bg-amber-600/20 border-amber-500 text-amber-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
                        >
                          JazzCash
                        </button>
                        <button 
                          type="button"
                          onClick={() => setPaymentMethod('easypaisa')}
                          className={`p-2 rounded-xl border font-bold text-[10px] text-center ${paymentMethod === 'easypaisa' ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
                        >
                          EasyPaisa
                        </button>
                        <button 
                          type="button"
                          onClick={() => setPaymentMethod('cod')}
                          className={`p-2 rounded-xl border font-bold text-[10px] text-center ${paymentMethod === 'cod' ? 'bg-violet-600/20 border-violet-500 text-violet-300' : 'bg-slate-900 border-slate-800 text-slate-400'}`}
                        >
                          C.O.D.
                        </button>
                      </div>
                    </div>

                    {/* Cost Breakdown */}
                    <div className="space-y-2 border-t border-slate-800 pt-4 text-xs font-semibold">
                      <div className="flex justify-between text-slate-400">
                        <span>Cart Subtotal</span>
                        <span>{formatPKR(cartTotal)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Platform Fee (included)</span>
                        <span className="text-brand-300">{formatPKR(calculatedPlatformFee)}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Shipping Delivery</span>
                        <span className="text-emerald-400">FREE</span>
                      </div>
                      <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-slate-800/60">
                        <span>Grand Total</span>
                        <span className="text-emerald-400">{formatPKR(cartTotal)}</span>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl mt-4 active:scale-95 transition-all shadow-lg shadow-emerald-600/20"
                    >
                      Confirm and Pay {formatPKR(cartTotal)}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ORDERS & TRACKING TAB */}
        {activeTab === 'orders' && (
          <div>
            <h3 className="text-lg font-bold text-slate-200 mb-6">Track Your Deliveries</h3>

            {myOrders.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl space-y-4">
                <Clock className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-slate-400 text-sm">No orders found. Buy some items first!</p>
                <button 
                  onClick={() => setActiveTab('shop')} 
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl"
                >
                  Browse Marketplace
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {myOrders.map(order => {
                  const currentTimelineIndex = order.timeline.length - 1;
                  const activeStep = order.status;

                  // Define standard 5-step status sequence
                  const steps = [
                    { key: 'pending', label: 'Placed' },
                    { key: 'approved', label: 'Confirmed' },
                    { key: 'shipped', label: 'Shipped' },
                    { key: 'out_for_delivery', label: 'Out for Delivery' },
                    { key: 'delivered', label: 'Delivered' }
                  ];

                  const getStepIndex = (status) => steps.findIndex(s => s.key === status);
                  const activeIndex = getStepIndex(activeStep);

                  return (
                    <div key={order.id} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
                      {/* Header info */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                        <div>
                          <p className="text-[10px] font-mono text-slate-500">ORDER ID: {order.id}</p>
                          <h4 className="text-sm font-bold text-white mt-1">Merchant: {order.storeName}</h4>
                          <p className="text-[10px] text-slate-400">Address: {order.shippingAddress.street}, {order.shippingAddress.city}</p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize border ${getStatusColor(order.status)}`}>
                            {order.status.replace(/_/g, ' ')}
                          </span>
                          <span className="text-sm font-extrabold text-emerald-400">{formatPKR(order.totalAmount)}</span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-slate-300">Items Ordered:</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-400">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 flex justify-between">
                              <span className="font-semibold truncate pr-2">{item.title}</span>
                              <span className="text-brand-300 font-bold shrink-0">Qty: {item.qty} ({formatPKR(item.price)})</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Progress bar */}
                      <div className="py-4">
                        <div className="relative flex justify-between items-center w-full">
                          {/* Connection line */}
                          <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-800 rounded" />
                          <div 
                            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-brand-500 to-emerald-500 rounded transition-all duration-500" 
                            style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
                          />

                          {/* Steps circles */}
                          {steps.map((step, idx) => {
                            const isDone = idx <= activeIndex;
                            const isCurrent = idx === activeIndex;

                            return (
                              <div key={step.key} className="relative z-10 flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-xs transition-all ${
                                  isCurrent ? 'bg-brand-600 border-brand-400 text-white scale-110 shadow-lg shadow-brand-500/30' :
                                  isDone ? 'bg-emerald-500 border-emerald-400 text-slate-950 shadow-md' :
                                  'bg-slate-900 border-slate-800 text-slate-500'
                                }`}>
                                  {idx + 1}
                                </div>
                                <span className={`text-[10px] font-bold mt-2 whitespace-nowrap hidden sm:block ${
                                  isCurrent ? 'text-brand-300' : isDone ? 'text-emerald-400' : 'text-slate-500'
                                }`}>
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Rider & Map Info */}
                      {order.riderName && (
                        <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center gap-4">
                          <div className="shrink-0 flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center border border-sky-500/30 font-bold text-lg uppercase shrink-0">
                              🏍️
                            </div>
                            <div>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Assigned Rider</p>
                              <h5 className="text-sm font-bold text-white mt-0.5">{order.riderName}</h5>
                            </div>
                          </div>
                          
                          {/* Live Track Details */}
                          <div className="flex-1 text-xs text-slate-400 text-center md:text-left leading-relaxed">
                            <strong className="text-sky-300">Live Delivery Route:</strong> Sourced from merchant store to your shipping address in {order.shippingAddress.city}. 
                            {order.status === 'shipped' && ' Rider is heading to store for pickup.'}
                            {order.status === 'out_for_delivery' && ' Rider is near your block in Gulberg! Prepare JazzCash/COD.'}
                            {order.status === 'delivered' && ' Delivered successfully. Payment settled.'}
                          </div>

                          <span className="text-xs bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-slate-300">
                            📞 0333-7654321
                          </span>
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
        {activeTab === 'notifications' && (
          <div>
            <h3 className="text-lg font-bold text-slate-200 mb-6">Your Notification Center</h3>

            {myNotifications.length === 0 ? (
              <div className="text-center py-20 glass-panel rounded-3xl space-y-4">
                <Bell className="w-12 h-12 text-slate-600 mx-auto animate-bounce" />
                <p className="text-slate-400 text-sm">No notifications found.</p>
              </div>
            ) : (
              <div className="space-y-4 max-w-2xl mx-auto">
                {myNotifications.map((notif, index) => (
                  <div key={index} className={`p-4 rounded-2xl border flex gap-4 transition-all duration-300 ${
                    notif.isRead ? 'glass-panel border-slate-800/80' : 'bg-brand-600/10 border-brand-500/40 shadow-[0_0_15px_-5px_rgba(139,92,246,0.35)]'
                  }`}>
                    <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 text-sm">
                      📢
                    </div>
                    <div className="flex-1 min-w-0 text-xs">
                      <h4 className="font-bold text-white flex items-center justify-between">
                        <span>{notif.title}</span>
                        <span className="text-[10px] text-slate-500 font-normal">{new Date(notif.createdAt).toLocaleTimeString()}</span>
                      </h4>
                      <p className="text-slate-400 mt-1 leading-relaxed">
                        {notif.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in font-sans">
          <div className="glass-panel w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl relative border border-slate-700/60 max-h-[90vh] overflow-y-auto">
            
            {/* Close Button */}
            <button 
              onClick={() => setSelectedProduct(null)} 
              className="absolute top-4 right-4 z-10 p-2 bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full border border-slate-800 transition-all duration-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 sm:p-8">
              
              {/* Product Media Column */}
              <div className="space-y-4">
                <div className="aspect-square rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
                  <img src={selectedProduct.images[0]} alt={selectedProduct.title} className="w-full h-full object-cover" />
                </div>
                
                {/* Sentiment Analysis Widgets */}
                {selectedProduct.sentimentStats && (
                  <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 text-xs space-y-3">
                    <h5 className="font-bold text-brand-300 flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-brand-400 fill-brand-400" />
                      <span>AI Review Sentiment Analysis</span>
                    </h5>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      AI evaluated {selectedProduct.reviewsCount} customer reviews for semantic keyword distributions:
                    </p>
                    
                    <div className="space-y-2 font-bold text-[10px]">
                      {/* Positive */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-emerald-400">
                          <span>Positive Sentiment</span>
                          <span>{selectedProduct.sentimentStats.positive}%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-400 h-full" style={{ width: `${selectedProduct.sentimentStats.positive}%` }} />
                        </div>
                      </div>
                      
                      {/* Neutral */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-slate-400">
                          <span>Neutral Sentiment</span>
                          <span>{selectedProduct.sentimentStats.neutral}%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-slate-400 h-full" style={{ width: `${selectedProduct.sentimentStats.neutral}%` }} />
                        </div>
                      </div>

                      {/* Negative */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-rose-400">
                          <span>Negative Sentiment</span>
                          <span>{selectedProduct.sentimentStats.negative}%</span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          <div className="bg-rose-400 h-full" style={{ width: `${selectedProduct.sentimentStats.negative}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Product Info & Reviews Column */}
              <div className="space-y-6 flex flex-col justify-between">
                <div>
                  <span className="px-2.5 py-1 bg-brand-600/20 text-brand-300 border border-brand-500/30 text-[10px] font-bold uppercase rounded-full tracking-wider">
                    {selectedProduct.category}
                  </span>
                  
                  <h3 className="text-xl font-extrabold text-white mt-3">{selectedProduct.title}</h3>
                  
                  <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                    <span className="font-semibold text-slate-300">SKU: {selectedProduct.sku}</span>
                    <span className={`font-bold ${selectedProduct.stock > 5 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {selectedProduct.stock > 0 ? `In Stock: ${selectedProduct.stock}` : 'Out of Stock'}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-4 leading-relaxed">
                    {selectedProduct.description}
                  </p>

                  {/* Price Block */}
                  <div className="mt-5 p-4 bg-slate-900/60 rounded-2xl border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">Market Price</p>
                      <div className="flex items-baseline gap-2 mt-0.5">
                        <span className="text-lg font-black text-emerald-400">{formatPKR(selectedProduct.discountPrice)}</span>
                        {selectedProduct.discountPrice < selectedProduct.price && (
                          <span className="text-xs text-slate-500 line-through">{formatPKR(selectedProduct.price)}</span>
                        )}
                      </div>
                    </div>
                    <button
                      disabled={selectedProduct.stock === 0}
                      onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }}
                      className="px-5 py-2.5 bg-brand-600 hover:bg-brand-500 disabled:bg-slate-800 disabled:text-slate-600 text-white text-xs font-bold rounded-xl transition-all shadow-lg active:scale-95 shadow-brand-500/10"
                    >
                      Add to Basket
                    </button>
                  </div>
                </div>

                {/* Customer Reviews Section */}
                <div className="border-t border-slate-800 pt-6 space-y-4 flex-1">
                  <h4 className="text-sm font-bold text-slate-200">Customer Feedback & Reviews</h4>
                  
                  {/* Reviews List */}
                  <div className="max-h-48 overflow-y-auto space-y-3 pr-2 scroll-style">
                    {db.reviews.filter(r => r.productId === selectedProduct.id).length === 0 ? (
                      <p className="text-xs text-slate-500 italic">No customer reviews yet. Be the first to share your thoughts!</p>
                    ) : (
                      db.reviews
                        .filter(r => r.productId === selectedProduct.id)
                        .map(rev => (
                          <div key={rev.id} className="p-3 bg-slate-900/40 rounded-xl border border-slate-800/80 space-y-1.5">
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="font-bold text-slate-300">{rev.userName}</span>
                              <span className="text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex text-amber-400 gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className={`w-3 h-3 ${i < rev.rating ? 'fill-amber-400' : 'text-slate-700'}`} />
                                ))}
                              </div>
                              <span className={`px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-widest ${
                                rev.sentiment === 'positive' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                                rev.sentiment === 'negative' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                                'bg-slate-800 text-slate-400 border border-slate-700'
                              }`}>
                                AI: {rev.sentiment}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-normal">{rev.comment}</p>
                          </div>
                        ))
                    )}
                  </div>

                  {/* Add Review Form */}
                  <form onSubmit={handleAddReview} className="space-y-3 pt-3 border-t border-slate-800/60 text-xs">
                    <p className="font-bold text-slate-300">Write an AI-Sentiment Tagged Review</p>
                    {reviewError && <p className="text-[10px] text-rose-400 font-bold">{reviewError}</p>}
                    
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 font-semibold">Your Rating:</span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-0.5 focus:outline-none transition-transform active:scale-125"
                          >
                            <Star className={`w-4 h-4 ${star <= reviewRating ? 'text-amber-400 fill-amber-400' : 'text-slate-700'}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <input 
                        type="text"
                        placeholder="e.g. Excellent noise canceling and fast delivery from Zain Electronics..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-brand-500"
                      />
                      <button 
                        type="submit"
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold rounded-xl transition-all"
                      >
                        Submit
                      </button>
                    </div>
                  </form>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
      
    </div>
  );
}
