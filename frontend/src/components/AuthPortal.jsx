// src/components/AuthPortal.jsx
import React, { useState } from 'react';
import { ShieldAlert, ShoppingBag, Truck, ClipboardList, Lock, Mail, User, Phone, MapPin, ArrowRight } from 'lucide-react';
import { getDB, saveDB } from '../utils/seedData';

export default function AuthPortal({ onLoginSuccess }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('buyer');
  const [city, setCity] = useState('Lahore');
  const [street, setStreet] = useState('');
  const [error, setError] = useState('');

  // Handle Login
  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    const db = getDB();
    const foundUser = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase().trim()
    );

    if (foundUser) {
      onLoginSuccess(foundUser);
    } else {
      setError('Invalid credentials. Check your email or try the Dev Switcher below.');
    }
  };

  // Handle Register
  const handleRegister = (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !phone || !street) {
      setError('Please fill in all required fields.');
      return;
    }

    // Phone validation (Pakistani format)
    const phoneRegex = /^((\+92)|(0092))?3\d{9}$|^03\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setError('Please enter a valid Pakistani mobile number (e.g., 03211234567 or +923211234567).');
      return;
    }

    const db = getDB();
    // Check if email already exists
    if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase().trim())) {
      setError('This email address is already registered.');
      return;
    }

    const newUserId = `usr_${role}_${Math.floor(100 + Math.random() * 900)}`;
    const newUser = {
      id: newUserId,
      name,
      email: email.toLowerCase().trim(),
      role,
      phone,
      address: {
        street,
        city,
        state: city === 'Karachi' ? 'Sindh' : city === 'Islamabad' ? 'Islamabad Capital Territory' : 'Punjab',
        postalCode: city === 'Lahore' ? '54000' : city === 'Karachi' ? '75000' : '44000',
        country: 'Pakistan'
      },
      avatar: `https://images.unsplash.com/photo-${role === 'buyer' ? '1534528741775-53994a69daeb' : role === 'seller' ? '1506794778202-cad84cf45f1d' : '1500648767791-00dcc994a43e'}?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80`
    };

    // If seller, initialize store automatically
    if (role === 'seller') {
      const storeId = `str_${Math.floor(100 + Math.random() * 900)}`;
      newUser.storeId = storeId;
      
      const newStore = {
        id: storeId,
        sellerId: newUserId,
        storeName: `${name}'s Premium Outlet`,
        description: `Bespoke merchandise and high quality curated goods supplied by ${name} in ${city}.`,
        category: 'General',
        commissionRate: 0.04, // 4% default
        banner: 'https://images.unsplash.com/photo-1472851294608-062f824d296e?auto=format&fit=crop&w=1200&h=400&q=80',
        rating: 5.0
      };
      
      db.stores.push(newStore);
    }

    db.users.push(newUser);
    saveDB(db);
    onLoginSuccess(newUser);
  };

  const getRoleCardClass = (selectedRole) => {
    const base = "flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-200 cursor-pointer ";
    if (role === selectedRole) {
      return base + "bg-brand-600/30 border-brand-500 text-white shadow-lg";
    }
    return base + "bg-slate-800/30 border-slate-700/60 hover:bg-slate-800/60 text-slate-400 hover:text-slate-200";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-mesh-gradient py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-md w-full space-y-8 glass-panel p-8 rounded-3xl shadow-2xl relative overflow-hidden">
        
        {/* Decorative subtle background blobs */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-brand-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
            <ShoppingBag className="h-6 w-6 text-white" />
          </div>
          <h2 className="mt-6 text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r' from-brand-300 via-brand-100 to-emerald-300 tracking-tight">
            AI Vendor Marketplace
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {isRegistering ? 'Create your Pakistani multi-role account' : 'Sign in to access your role-based dashboard'}
          </p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/20 border border-rose-500/40 text-rose-300 rounded-xl text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={isRegistering ? handleRegister : handleLogin}>
          <div className="space-y-4">
            
            {/* REGISTER FIELDS */}
            {isRegistering && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Muhammad Bilal"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-700/60 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Select Account Role
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <div onClick={() => setRole('buyer')} className={getRoleCardClass('buyer')}>
                      <ShoppingBag className="w-5 h-5 mb-1.5 text-emerald-400" />
                      <span className="text-xs font-bold">Buyer</span>
                    </div>
                    <div onClick={() => setRole('seller')} className={getRoleCardClass('seller')}>
                      <ClipboardList className="w-5 h-5 mb-1.5 text-brand-400" />
                      <span className="text-xs font-bold">Seller</span>
                    </div>
                    <div onClick={() => setRole('delivery')} className={getRoleCardClass('delivery')}>
                      <Truck className="w-5 h-5 mb-1.5 text-sky-400" />
                      <span className="text-xs font-bold">Rider</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. 03211234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-700/60 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-900/60 border border-slate-700/60 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors text-white cursor-pointer"
                    >
                      <option value="Lahore">Lahore</option>
                      <option value="Karachi">Karachi</option>
                      <option value="Islamabad">Islamabad</option>
                      <option value="Rawalpindi">Rawalpindi</option>
                      <option value="Multan">Multan</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      Street Address
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. House 45, Phase 5"
                        value={street}
                        onChange={(e) => setStreet(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-700/60 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors text-white"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* EMAIL & PASSWORD (SHARED) */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="name@domain.pk"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-700/60 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors text-white"
                />
              </div>
            </div>

            {!isRegistering && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/60 border border-slate-700/60 rounded-xl text-sm focus:outline-none focus:border-brand-500 transition-colors text-white"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-500 active:scale-[0.98] transition-all shadow-lg shadow-brand-500/25"
            >
              <span>{isRegistering ? 'Create Merchant/Buyer Account' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setError('');
            }}
            className="text-xs text-brand-400 hover:text-brand-300 font-semibold focus:outline-none transition-colors"
          >
            {isRegistering ? 'Already have an account? Sign in here' : "Don't have an account? Sign up today"}
          </button>
        </div>

        {/* Hints */}
        <div className="mt-8 p-4 bg-slate-900/40 rounded-2xl border border-slate-800 text-[10px] text-slate-500 leading-relaxed">
          <span className="font-bold text-slate-400 block mb-1">💡 Testing Hint:</span>
          Use the floating <strong className="text-brand-400">Dev Persona Switcher</strong> in the bottom-right corner to bypass login and switch roles instantly!
        </div>

      </div>
    </div>
  );
}
