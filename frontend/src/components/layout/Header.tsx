'use client';

import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Sun, Moon, Monitor, LogOut, User, Settings, Bell, HelpCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';
import { Avatar, AvatarGroup } from '../ui/Avatar';
import { useAuthStore } from '../../store';
import { useUIStore } from '../../store';
import { useNavigate, useLocation } from 'react-router-dom';

interface HeaderProps {
  onMenuClick?: () => void;
  showMenu?: boolean;
}

export const Header = forwardRef<HTMLHeaderElement, HeaderProps>(
  ({ className, onMenuClick, showMenu = true }, ref) => {
    const { user, logout } = useAuthStore();
    const { theme, setTheme } = useUIStore();
    const navigate = useNavigate();
    const location = useLocation();

    const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

    const handleLogout = () => {
      logout();
      navigate('/login');
    };

    const getPortalName = () => {
      if (!user) return 'VitalBytes';
      switch (user.role) {
        case 'customer':
          return 'Patient Portal';
        case 'hospital_staff':
          return 'Hospital Portal';
        case 'vitalbytes_staff':
          return 'Staff Console';
        default:
          return 'VitalBytes';
      }
    };

    const getPortalHref = () => {
      if (!user) return '/';
      switch (user.role) {
        case 'customer':
          return '/dashboard';
        case 'hospital_staff':
          return '/hospital';
        case 'vitalbytes_staff':
          return '/staff';
        default:
          return '/';
      }
    };

    return (
      <header
        ref={ref}
        className={cn(
          'fixed top-0 left-0 right-0 z-40 bg-surface-DEFAULT/80 dark:bg-surface-dark/80 backdrop-blur-xl border-b border-border-light dark:border-border-dark',
          className
        )}
      >
        <div className="container h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {showMenu && onMenuClick && (
              <Button variant="ghost" size="sm" onClick={onMenuClick} className="lg:hidden" aria-label="Toggle menu">
                <Menu className="w-5 h-5" />
              </Button>
            )}

            <Link to={getPortalHref()} className="flex items-center gap-2" aria-label={getPortalName()}>
              <div className="w-8 h-8 rounded-lg bg-vital-500 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="font-display font-semibold text-heading-sm text-text-primary hidden sm:block">
                VitalBytes
              </span>
            </Link>

            <span className="hidden md:block text-body-sm text-text-muted px-3 py-1 rounded-lg bg-navy-50 dark:bg-navy-900/30">
              {getPortalName()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>

            <Button variant="ghost" size="sm" aria-label="Notifications">
              <Bell className="w-5 h-5" />
            </Button>

            <Button variant="ghost" size="sm" aria-label="Help">
              <HelpCircle className="w-5 h-5" />
            </Button>

            <div className="flex items-center gap-2 pl-2 border-l border-border-light dark:border-border-dark">
              <Avatar
                src={user?.avatarUrl}
                name={user?.fullName}
                size="sm"
                status="online"
              />
              <div className="hidden sm:block text-left">
                <p className="text-body-sm font-medium text-text-primary">{user?.fullName}</p>
                <p className="text-caption text-text-muted capitalize">{user?.role.replace('_', ' ')}</p>
              </div>
            </div>
          </div>
        </div>
      </header>
    )
  }
);

Header.displayName = 'Header';