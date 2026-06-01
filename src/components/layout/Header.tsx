'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { Menu, Bell, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/ui/ThemeContext';

interface HeaderProps {
  onMenuToggle: () => void;
  title?: string;
}

export default function Header({ onMenuToggle, title = 'Dashboard' }: HeaderProps) {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="bg-card border-b border-border h-16 px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-4">
        {/* Toggle menu for mobile */}
        <button
          onClick={onMenuToggle}
          className="text-muted-foreground hover:text-foreground lg:hidden p-1.5 rounded-md hover:bg-secondary focus:outline-none cursor-pointer"
        >
          <Menu className="w-6 h-6" />
        </button>
        
        {/* Page Title */}
        <h1 className="text-lg font-semibold text-foreground capitalize">{title}</h1>
      </div>

      <div className="flex items-center gap-3 md:gap-4">
        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="text-muted-foreground hover:text-foreground p-1.5 rounded-md hover:bg-secondary transition-colors focus:outline-none cursor-pointer"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
        </button>

        {/* Bell Icon Notification */}
        <button className="text-muted-foreground hover:text-foreground p-1.5 rounded-md hover:bg-secondary transition-colors focus:outline-none cursor-pointer">
          <Bell className="w-5 h-5" />
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-border" />

        {/* User Card */}
        <div className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            src={session?.user?.avatar || 'https://ui-avatars.com/api/?name=User'} 
            alt={session?.user?.name || 'User'} 
            className="w-8 h-8 rounded-full border border-border object-cover"
          />
          <span className="hidden md:inline text-sm font-medium text-foreground/80">
            {session?.user?.name}
          </span>
        </div>
      </div>
    </header>
  );
}
