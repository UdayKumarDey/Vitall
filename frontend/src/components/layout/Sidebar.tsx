'use client';

import { forwardRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { X, ChevronRight, Home, Stethoscope, Calendar, FileText, MessageSquare, Users, BarChart3, Settings, Shield, Building2, ClipboardList, Activity, HeartPulse } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';
import { useAuthStore } from '../../store';
import { useUIStore } from '../../store';

const navigation = {
  customer: [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/dashboard/symptom-checker', label: 'Symptom Checker', icon: HeartPulse },
    { href: '/dashboard/assessments', label: 'My Assessments', icon: FileText },
    { href: '/dashboard/appointments', label: 'Appointments', icon: Calendar },
    { href: '/dashboard/doctors', label: 'Find Doctors', icon: Stethoscope },
    { href: '/dashboard/chat', label: 'Health Advisor', icon: MessageSquare },
    { href: '/dashboard/records', label: 'Health Records', icon: ClipboardList },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  ],
  hospital_staff: [
    { href: '/hospital', label: 'Overview', icon: Home },
    { href: '/hospital/appointments', label: 'Appointments', icon: Calendar },
    { href: '/hospital/doctors', label: 'Doctor Roster', icon: Users },
    { href: '/hospital/patients', label: 'Patients', icon: Activity },
    { href: '/hospital/analytics', label: 'Analytics', icon: BarChart3 },
    { href: '/hospital/settings', label: 'Settings', icon: Settings },
  ],
  vitalbytes_staff: [
    { href: '/staff', label: 'Overview', icon: Home },
    { href: '/staff/hospitals', label: 'Hospitals', icon: Building2 },
    { href: '/staff/doctors', label: 'All Doctors', icon: Users },
    { href: '/staff/analytics', label: 'Platform Analytics', icon: BarChart3 },
    { href: '/staff/audit', label: 'Audit Logs', icon: Shield },
    { href: '/staff/settings', label: 'Settings', icon: Settings },
  ],
} as const;

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar = forwardRef<HTMLAsideElement, SidebarProps>(
  ({ className, isOpen, onClose }, ref) => {
    const { user } = useAuthStore();
    const { sidebarOpen } = useUIStore();
    const location = useLocation();

    if (!user) return null;

    const items = navigation[user.role];

    return (
      <>
        {isOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        )}
        <aside
          ref={ref}
          className={cn(
            'fixed top-16 left-0 z-50 h-[calc(100vh-4rem)] w-64 bg-surface-DEFAULT dark:bg-surface-dark border-r border-border-light dark:border-border-dark transform transition-transform duration-normal lg:translate-x-0',
            isOpen || sidebarOpen ? 'translate-x-0' : '-translate-x-full',
            className
          )}
          aria-label="Sidebar navigation"
        >
          <div className="flex flex-col h-full">
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto" role="navigation" aria-label="Main navigation">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
                return (
                  <NavLink
                    key={item.href}
                    to={item.href}
                    className={({ isActive: active }) => cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-body-sm font-medium transition-all duration-fast',
                      active
                        ? 'bg-vital-50 dark:bg-vital-900/30 text-vital-700 dark:text-vital-300'
                        : 'text-text-secondary hover:bg-navy-50 dark:hover:bg-navy-800 hover:text-text-primary'
                    )}
                    onClick={onClose}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-vital-500')} aria-hidden="true" />
                    <span>{item.label}</span>
                    {isActive && <ChevronRight className="w-4 h-4 ml-auto text-vital-500" aria-hidden="true" />}
                  </NavLink>
                );
              })}
            </nav>

            <div className="p-4 border-t border-border-light dark:border-border-dark">
              <Button
                variant="ghost"
                fullWidth
                onClick={onClose}
                className="justify-start text-text-secondary hover:text-status-error"
              >
                <LogOut className="w-5 h-5 mr-2" aria-hidden="true" />
                Sign Out
              </Button>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="absolute top-4 right-4 lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </Button>
        </aside>
      </>
    );
  }
);

Sidebar.displayName = 'Sidebar';