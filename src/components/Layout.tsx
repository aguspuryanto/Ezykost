import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, BedDouble, Users, Wallet, FileText, Calendar as CalendarIcon, Box, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: Home },
    { name: 'Rooms', path: '/rooms', icon: BedDouble },
    { name: 'Occupants', path: '/occupants', icon: Users },
    { name: 'Finance', path: '/finance', icon: Wallet },
    { name: 'Reports', path: '/reports', icon: FileText },
    { name: 'Inventory', path: '/inventory', icon: Box },
    { name: 'Calendar', path: '/calendar', icon: CalendarIcon },
  ];

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-gray-50 md:flex">
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-white border-b border-gray-100 flex items-center justify-between p-4 sticky top-0 z-20">
        <div className="font-bold text-xl text-gray-900 tracking-tight">Ezykost</div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 -mr-2">
          {mobileMenuOpen ? <X className="size-6 text-gray-600" /> : <Menu className="size-6 text-gray-600" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <div className={`
        fixed inset-y-0 left-0 z-10 w-64 bg-white border-r border-gray-100 transform transition-transform duration-200 ease-in-out md:static md:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col pt-4 md:pt-6">
          <div className="hidden md:flex items-center px-6 mb-8">
            <div className="font-bold text-2xl text-gray-900 tracking-tight">Ezykost</div>
          </div>
          <div className="px-6 pb-4 border-b border-gray-100 md:hidden flex items-center gap-3">
             <img src={user?.photoURL || ''} alt="User" className="size-10 rounded-full" />
             <div className="text-sm font-medium text-gray-800 truncate">{user?.displayName}</div>
          </div>
          
          <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={closeMenu}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors
                  ${isActive 
                    ? 'bg-gray-100 text-gray-900' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                `}
              >
                <item.icon className="size-5" />
                {item.name}
              </NavLink>
            ))}
          </nav>
          
          <div className="p-4 border-t border-gray-100">
            <button 
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm text-red-600 hover:bg-red-50 w-full transition-colors"
            >
              <LogOut className="size-5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/50 z-0 md:hidden backdrop-blur-sm"
          onClick={closeMenu}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full md:w-auto h-[calc(100vh-65px)] md:h-screen">
        <div className="max-w-5xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
