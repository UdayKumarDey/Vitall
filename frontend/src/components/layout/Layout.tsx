'use client';

import { ReactNode, useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { useAuthStore } from '../../store';
import { useUIStore } from '../../store';
import { cn } from '../../lib/utils';

interface LayoutProps {
  children?: ReactNode;
}

export function MainLayout({ children }: LayoutProps) {
  const { user, isLoading } = useAuthStore();
  const { sidebarOpen, setSidebarOpen, theme } = useUIStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const root = document.documentElement;
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  if (isLoading && !mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-light dark:bg-surface-dark">
        <div className="w-12 h-12 border-4 border-vital-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className={cn('min-h-screen bg-surface-light dark:bg-surface-dark', { 'dark': theme === 'dark' })}>
      <Header onMenuClick={() => setSidebarOpen(true)} showMenu={!!user} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <main className="pt-16 lg:pl-64 min-h-[calc(100vh-4rem)] transition-all duration-normal">
        <AnimatePresence mode="wait">
          <div key={window.location.pathname} className="container py-8 animate-in">
            {children || <Outlet />}
          </div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export function PublicLayout({ children }: LayoutProps) {
  const { theme } = useUIStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const root = document.documentElement;
    if (theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className={cn('min-h-screen bg-surface-light dark:bg-surface-dark', { 'dark': theme === 'dark' })}>
      <Header showMenu={false} />
      <main className="pt-16">
        {children}
      </main>
    </div>
  );
}