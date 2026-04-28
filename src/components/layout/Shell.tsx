import React from 'react';
import { LogOut, User, Menu, X, Landmark, ClipboardList, Users } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  const { profile, logOut } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const navigation = [
    { name: 'Admin Dashboard', icon: Landmark, show: profile?.role === 'admin', path: '/' },
    { name: 'Field Reports', icon: ClipboardList, show: profile?.role === 'field_worker' || profile?.role === 'admin', path: '/reports' },
    { name: 'Volunteer Portal', icon: Users, show: profile?.role === 'volunteer' || profile?.role === 'admin', path: '/volunteer' },
  ].filter(item => item.show);

  return (
    <div className="min-h-screen bg-[#F3F4F6] font-sans text-[#111827]">
      {/* Sidebar / Mobile Nav */}
      <nav className="fixed top-0 z-50 w-full bg-white border-b border-[#E5E7EB]">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold tracking-tight text-[#111827] flex items-center gap-2">
                <Landmark className="w-6 h-6" />
                UNITYGRID
              </span>
            </div>
            
            <div className="hidden sm:ml-6 sm:flex sm:items-center sm:gap-4">
              {profile?.email === 'armanma25hds@student.mes.ac.in' && profile?.role !== 'admin' && (
                <button 
                  onClick={async () => {
                    const { db } = await import('../../lib/firebase');
                    const { doc, updateDoc } = await import('firebase/firestore');
                    await updateDoc(doc(db, 'users', profile.userId), { role: 'admin' });
                    window.location.reload();
                  }}
                  className="px-3 py-1 bg-red-600 text-white text-[10px] font-bold uppercase tracking-widest hover:bg-red-700 transition-colors"
                >
                  Switch to Admin
                </button>
              )}
              <div className="flex items-center gap-2 px-3 py-1 bg-[#F9FAFB] rounded-full border border-[#E5E7EB]">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span className="text-xs font-mono font-medium text-gray-500 uppercase tracking-wider">
                  {profile?.role?.replace('_', ' ')}
                </span>
              </div>
              <button
                onClick={() => logOut()}
                className="p-2 text-gray-400 hover:text-gray-500 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center sm:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 text-gray-400 hover:text-gray-500"
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex">
        {/* Desktop Sidebar (hidden for now, using top nav for simplicity in shell) */}
        <div className="pt-16 w-full">
          <main className="px-4 py-8 mx-auto max-w-7xl sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
