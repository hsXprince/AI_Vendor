// src/components/DevRoleSwitcher.jsx
import React, { useState } from 'react';
import { ShieldAlert, Users, ChevronRight, User, ShoppingBag, Truck, ClipboardList } from 'lucide-react';
import { getDB } from '../utils/seedData';

export default function DevRoleSwitcher({ currentUser, onSwitchRole }) {
  const [isOpen, setIsOpen] = useState(false);
  const db = getDB();
  const testUsers = db.users;

  const getRoleIcon = (role) => {
    switch (role) {
      case 'buyer':
        return <ShoppingBag className="w-4 h-4 text-emerald-400" />;
      case 'seller':
        return <ClipboardList className="w-4 h-4 text-violet-400" />;
      case 'delivery':
        return <Truck className="w-4 h-4 text-sky-400" />;
      case 'admin':
        return <ShieldAlert className="w-4 h-4 text-rose-400" />;
      default:
        return <User className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-3 bg-brand-600 hover:bg-brand-500 text-white rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 border border-brand-400/30"
      >
        <Users className="w-5 h-5 animate-pulse" />
        <span className="text-sm font-semibold tracking-wide">Dev Persona Switcher</span>
        <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`} />
      </button>

      {/* Popover Menu */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-80 glass-panel p-5 rounded-2xl shadow-2xl animate-fade-in border border-slate-700/50">
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-800">
            <ShieldAlert className="w-5 h-5 text-brand-400" />
            <h4 className="text-sm font-bold text-slate-200">Developer Testing Portal</h4>
          </div>
          
          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Switch between these seeded Pakistani accounts instantly to experience and test workflows for each distinct user role.
          </p>

          <div className="flex flex-col gap-2">
            {testUsers.map((user) => {
              const isSelected = currentUser?.id === user.id;
              return (
                <button
                  key={user.id}
                  onClick={() => {
                    onSwitchRole(user);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200 group ${
                    isSelected
                      ? 'bg-brand-600/30 border border-brand-500/50 text-white'
                      : 'hover:bg-slate-800/40 border border-transparent text-slate-300 hover:text-white'
                  }`}
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-9 h-9 rounded-full border border-slate-700 object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate group-hover:text-brand-300 transition-colors">
                      {user.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate mt-0.5 capitalize flex items-center gap-1">
                      {getRoleIcon(user.role)}
                      <span>{user.role}</span> • <span>{user.address.city}</span>
                    </p>
                  </div>
                  {isSelected && (
                    <span className="w-2 h-2 rounded-full bg-brand-500 animate-ping shadow-[0_0_10px_rgba(139,92,246,0.6)]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] text-center text-slate-500">
            Persistent state stored locally in LocalStorage
          </div>
        </div>
      )}
    </div>
  );
}
