'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Users, 
  User, 
  LogOut, 
  X,
  Layers
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = session?.user?.role;

  const adminLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Tasks', href: '/admin/tasks', icon: CheckSquare },
    { name: 'Employees', href: '/admin/employees', icon: Users },
  ];

  const employeeLinks = [
    { name: 'My Tasks', href: '/employee/dashboard', icon: CheckSquare },
    { name: 'Profile', href: '/employee/profile', icon: User },
  ];

  const links = role === 'admin' ? adminLinks : employeeLinks;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-[#06080f]/60 backdrop-blur-xs z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 w-64 bg-[#151d30] border-r border-slate-800 z-40 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen flex flex-col justify-between ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Logo / Brand Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
            <Link href="/" className="flex items-center gap-2 font-bold text-lg text-white" onClick={onClose}>
              <Layers className="w-6 h-6 text-indigo-500" />
              <span className="gradient-text">TaskFlow</span>
            </Link>
            <button 
              onClick={onClose} 
              className="text-gray-400 hover:text-gray-200 lg:hidden p-1 rounded-md hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="mt-6 px-4 space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer profile info & Logout */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 mb-4 px-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={session?.user?.avatar || 'https://ui-avatars.com/api/?name=User'} 
              alt={session?.user?.name || 'User'} 
              className="w-10 h-10 rounded-full border border-slate-700 object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-200 truncate">{session?.user?.name}</p>
              <p className="text-xs text-indigo-400 font-medium capitalize">{role}</p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-slate-800/60 hover:bg-rose-950/40 text-gray-400 hover:text-rose-400 border border-slate-700/60 hover:border-rose-900/60 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
