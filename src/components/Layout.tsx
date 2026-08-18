import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Leaf, Scan, Trophy, User, Home } from 'lucide-react';
import { cn } from '../lib/utils';
import { Chatbot } from './Chatbot';
import { useAuth } from '../contexts/AuthContext';
import { Login } from '../screens/Login';

export function Layout() {
  const { user } = useAuth();
  
  const navItems = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/scan", icon: Scan, label: "Scan" },
    { to: "/impact", icon: Trophy, label: "Impact" },
    { to: "/profile", icon: User, label: "Profile" }
  ];

  if (!user) {
    return (
      <div className="min-h-screen bg-forest text-sand font-sans">
        <Login />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-forest text-sand font-sans pb-20 md:pb-0">
      {/* Desktop Navigation */}
      <header className="hidden md:flex items-center justify-between px-8 py-6 max-w-7xl mx-auto w-full border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="bg-emerald-light p-2 rounded-xl text-forest">
            <Leaf className="w-5 h-5" />
          </div>
          <span className="font-serif text-2xl font-bold tracking-tight text-white">EcoLens</span>
        </div>
        
        <nav className="flex items-center gap-8">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 text-sm font-medium transition-colors",
                  isActive ? "text-emerald-light" : "text-sand/70 hover:text-white"
                )
              }
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        
        <NavLink to="/scan" className="primary-button px-6 py-2.5 rounded-full text-sm flex items-center gap-2">
          <Scan className="w-4 h-4" />
          Scan an Item
        </NavLink>
      </header>

      {/* Main Content Area */}
      <main className="max-w-md md:max-w-3xl lg:max-w-5xl mx-auto w-full px-4 py-6 md:py-10">
        <Outlet />
      </main>
      
      <Chatbot />

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 glass-card rounded-none rounded-t-3xl border-b-0 z-50 px-6 py-4 flex items-center justify-between">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-1 transition-colors",
                isActive ? "text-emerald-light" : "text-sand/50"
              )
            }
          >
            <item.icon className="w-6 h-6" strokeWidth={2} />
            <span className="text-[10px] font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
