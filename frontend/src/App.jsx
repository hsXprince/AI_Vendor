// src/App.jsx
import React, { useState, useEffect } from 'react';
import { getDB, initDB } from './utils/seedData';
import AuthPortal from './components/AuthPortal';
import BuyerDashboard from './components/BuyerDashboard';
import SellerDashboard from './components/SellerDashboard';
import RiderDashboard from './components/RiderDashboard';
import AdminDashboard from './components/AdminDashboard';
import DevRoleSwitcher from './components/DevRoleSwitcher';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  // Initialize DB on component mount
  useEffect(() => {
    initDB();
    const db = getDB();
    // Default to logging in the seeded buyer Zain Ahmed for convenient evaluation
    const defaultBuyer = db.users.find(u => u.role === 'buyer') || db.users[0];
    setCurrentUser(defaultBuyer);
  }, []);

  // Sync listener across windows / components storage actions
  useEffect(() => {
    const handleStorageUpdate = () => {
      setRefreshCount(prev => prev + 1);
      // Re-sync current user details in case storeId got linked or updated
      const db = getDB();
      if (currentUser) {
        const freshUser = db.users.find(u => u.id === currentUser.id);
        if (freshUser) {
          setCurrentUser(freshUser);
        }
      }
    };

    window.addEventListener('storage_update', handleStorageUpdate);
    return () => window.removeEventListener('storage_update', handleStorageUpdate);
  }, [currentUser]);

  const handleSwitchRole = (user) => {
    setCurrentUser(user);
    setRefreshCount(prev => prev + 1);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setRefreshCount(prev => prev + 1);
  };

  const renderDashboard = () => {
    if (!currentUser) {
      return <AuthPortal onLoginSuccess={handleLoginSuccess} />;
    }

    switch (currentUser.role) {
      case 'buyer':
        return (
          <BuyerDashboard 
            currentUser={currentUser} 
            onLogout={handleLogout} 
            triggerRefresh={refreshCount} 
          />
        );
      case 'seller':
        return (
          <SellerDashboard 
            currentUser={currentUser} 
            onLogout={handleLogout} 
            triggerRefresh={refreshCount} 
          />
        );
      case 'delivery':
        return (
          <RiderDashboard 
            currentUser={currentUser} 
            onLogout={handleLogout} 
            triggerRefresh={refreshCount} 
          />
        );
      case 'admin':
        return (
          <AdminDashboard 
            currentUser={currentUser} 
            onLogout={handleLogout} 
            triggerRefresh={refreshCount} 
          />
        );
      default:
        return <AuthPortal onLoginSuccess={handleLoginSuccess} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 bg-mesh-gradient antialiased selection:bg-brand-500 selection:text-white">
      {renderDashboard()}
      
      {/* Floating Developer Utility for testing the role transitions */}
      <DevRoleSwitcher 
        currentUser={currentUser} 
        onSwitchRole={handleSwitchRole} 
      />
    </div>
  );
}
