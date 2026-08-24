'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { User, Bell, Shield, Palette, Moon, Sun, Monitor, LogOut, Save, Loader2, Mail, Phone, Camera } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Container, Section, Stack } from '../../components/layout/Container';
import { SlideUp, StaggerContainer, StaggerItem } from '../../components/3d/Transitions';
import { useAuthStore } from '../../store';
import api, { endpoints } from '../../lib/api';
import toast from 'react-hot-toast';
import { cn } from '../../lib/utils';

const THEMES = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
] as const;

export default function SettingsPage() {
  const { user, setUser } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'appearance'>('profile');
  const [isSaving, setIsSaving] = useState(false);

  const profileForm = {
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  };

  const passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  const updateProfileMutation = useMutation({
    mutationFn: (data: typeof profileForm) => api.patch('/api/auth/profile', data),
    onSuccess: (response) => {
      const updatedUser = response.data.data.user;
      localStorage.setItem('vb_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
      toast.success('Profile updated');
      setIsSaving(false);
    },
    onError: () => {
      toast.error('Failed to update profile');
      setIsSaving(false);
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: { currentPassword: string; newPassword: string }) =>
      api.post('/api/auth/change-password', data),
    onSuccess: () => {
      toast.success('Password changed');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    },
    onError: () => toast.error('Failed to change password'),
  });

  const [passwordFormState, setPasswordForm] = useState(passwordForm);

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    updateProfileMutation.mutate(profileForm);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordFormState.newPassword !== passwordFormState.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwordFormState.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordFormState.currentPassword,
      newPassword: passwordFormState.newPassword,
    });
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ];

  return (
    <Section size="lg">
      <Container>
        <Stack gap={6}>
          <SlideUp>
            <div>
              <h1 className="font-display text-display-sm text-text-primary font-bold">Settings</h1>
              <p className="mt-1 text-body text-text-secondary">Manage your account preferences</p>
            </div>
          </SlideUp>

          <SlideUp delay={0.1}>
            <div className="flex flex-wrap gap-2" role="tablist">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg text-body-sm font-medium transition-all duration-fast',
                    activeTab === tab.id
                      ? 'bg-vital-500 text-white'
                      : 'bg-navy-100 dark:bg-navy-800 text-text-secondary hover:bg-vital-100 dark:hover:bg-vital-900/30'
                  )}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </SlideUp>

          {activeTab === 'profile' && (
            <SlideUp delay={0.2}>
              <StaggerContainer className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <StaggerItem delay={0}>
                  <Card variant="hover" padding="lg" className="lg:col-span-1">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-6">Profile Photo</h2>
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <Avatar src={user?.avatarUrl} name={user?.fullName} size="xl" />
                        <div>
                          <p className="font-medium text-text-primary">{user?.fullName}</p>
                          <p className="text-body-sm text-text-muted">{user?.email}</p>
                          <p className="text-body-sm text-text-muted capitalize">{user?.role.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <Button variant="outline" icon={<Camera className="w-4 h-4" />}>
                        Change Photo
                      </Button>
                      <Button variant="ghost" size="sm" className="text-status-error">
                        Remove Photo
                      </Button>
                    </div>
                  </Card>
                </StaggerItem>

                <StaggerItem delay={0.1}>
                  <Card variant="hover" padding="lg" className="lg:col-span-2">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-6">Personal Information</h2>
                    <form onSubmit={handleProfileSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                          value={profileForm.fullName}
                          onChange={(e) => (profileForm.fullName = e.target.value)}
                          label="Full Name"
                          placeholder="John Doe"
                          icon={<User className="w-5 h-5" />}
                          disabled={isSaving}
                        />
                        <Input
                          value={profileForm.email}
                          onChange={(e) => (profileForm.email = e.target.value)}
                          type="email"
                          label="Email"
                          placeholder="you@example.com"
                          icon={<Mail className="w-5 h-5" />}
                          disabled={isSaving}
                        />
                      </div>
                      <Input
                        value={profileForm.phone}
                        onChange={(e) => (profileForm.phone = e.target.value)}
                        type="tel"
                        label="Phone"
                        placeholder="+1 (555) 000-0000"
                        icon={<Phone className="w-5 h-5" />}
                        disabled={isSaving}
                      />
                      <div className="flex justify-end pt-4 border-t border-border-light dark:border-border-dark">
                        <Button type="submit" loading={isSaving} icon={<Save className="w-4 h-4" />}>
                          Save Changes
                        </Button>
                      </div>
                    </form>
                  </Card>
                </StaggerItem>
              </StaggerContainer>
            </SlideUp>
          )}

          {activeTab === 'security' && (
            <SlideUp delay={0.2}>
              <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-3xl">
                <StaggerItem delay={0}>
                  <Card variant="hover" padding="lg">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-6">Change Password</h2>
                    <form onSubmit={handlePasswordSubmit} className="space-y-4">
                      <Input
                        type="password"
                        value={passwordFormState.currentPassword}
                        onChange={(e) => setPasswordForm({ ...passwordFormState, currentPassword: e.target.value })}
                        label="Current Password"
                        placeholder="••••••••"
                        icon={<Shield className="w-5 h-5" />}
                      />
                      <Input
                        type="password"
                        value={passwordFormState.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordFormState, newPassword: e.target.value })}
                        label="New Password"
                        placeholder="••••••••"
                        icon={<Shield className="w-5 h-5" />}
                      />
                      <Input
                        type="password"
                        value={passwordFormState.confirmPassword}
                        onChange={(e) => setPasswordForm({ ...passwordFormState, confirmPassword: e.target.value })}
                        label="Confirm New Password"
                        placeholder="••••••••"
                        icon={<Shield className="w-5 h-5" />}
                      />
                      <Button type="submit" loading={changePasswordMutation.isPending} icon={<Save className="w-4 h-4" />}>
                        Update Password
                      </Button>
                    </form>
                  </Card>
                </StaggerItem>

                <StaggerItem delay={0.1}>
                  <Card variant="hover" padding="lg">
                    <h2 className="font-display text-heading-lg text-text-primary font-semibold mb-6">Active Sessions</h2>
                    <p className="text-body text-text-secondary mb-4">Manage your active login sessions</p>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 rounded-lg bg-navy-50 dark:bg-navy-900/30">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center">
                            <Monitor className="w-5 h-5 text-vital-600 dark:text-vital-400" />
                          </div>
                          <div>
                            <p className="font-medium text-text-primary">Current Session</p>
                            <p className="text-body-sm text-text-muted">Chrome on Windows • Active now</p>
                          </div>
                        </div>
                        <Badge variant="success" dot>Active</Badge>
                      </div>
                      <Button variant="ghost" size="sm" fullWidth className="text-status-error">
                        Sign out of all other sessions
                      </Button>
                    </div>
                  </Card>
                </StaggerItem>
              </StaggerContainer>
            </SlideUp>
          )}

          {activeTab === 'notifications' && (
            <SlideUp delay={0.2}>
              <StaggerContainer className="space-y-4 max-w-2xl">
                {[
                  { id: 'email-assessments', label: 'Assessment Results', description: 'Receive email when AI assessment is complete' },
                  { id: 'email-appointments', label: 'Appointment Updates', description: 'Confirmations, reminders, and changes' },
                  { id: 'email-chat', label: 'Chat Messages', description: 'New messages from health advisors' },
                  { id: 'email-reports', label: 'Medical Reports', description: 'New prescriptions and lab reports' },
                  { id: 'push-all', label: 'Push Notifications', description: 'Browser notifications for urgent updates' },
                ].map((item, i) => (
                  <StaggerItem key={item.id} delay={i * 0.05}>
                    <Card variant="hover" padding="md">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-vital-100 dark:bg-vital-900/30 flex items-center justify-center">
                            <Bell className="w-5 h-5 text-vital-600 dark:text-vital-400" />
                          </div>
                          <div>
                            <p className="font-medium text-text-primary">{item.label}</p>
                            <p className="text-body-sm text-text-muted">{item.description}</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" defaultChecked className="sr-only peer" />
                          <div className="w-11 h-6 bg-navy-200 dark:bg-navy-700 peer-focus:ring-2 peer-focus:ring-vital-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-vital-500"></div>
                        </label>
                      </div>
                    </Card>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </SlideUp>
          )}

          {activeTab === 'appearance' && (
            <SlideUp delay={0.2}>
              <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl">
                {THEMES.map((theme, i) => (
                  <StaggerItem key={theme.value} delay={i * 0.05}>
                    <button
                      className={cn(
                        'p-6 rounded-xl border-2 text-left transition-all duration-fast',
                        theme.value === 'light'
                          ? 'bg-white dark:bg-navy-800'
                          : theme.value === 'dark'
                          ? 'bg-navy-900'
                          : 'bg-gradient-to-r from-white to-navy-100 dark:from-navy-900 dark:to-navy-800'
                      )}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <theme.icon className="w-5 h-5 text-text-primary" />
                        <span className="font-medium text-text-primary">{theme.label}</span>
                      </div>
                      <p className="text-body-sm text-text-muted">Preview theme appearance</p>
                    </button>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            </SlideUp>
          )}

          <SlideUp delay={0.3}>
            <Card variant="hover" padding="lg" className="border-status-error/30 bg-status-error/5 dark:bg-status-error/10 max-w-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-heading-md text-text-primary font-semibold">Danger Zone</h3>
                  <p className="mt-1 text-body text-text-secondary">Irreversible actions</p>
                </div>
                <Button variant="danger" icon={<LogOut className="w-4 h-4" />}>
                  Delete Account
                </Button>
              </div>
            </Card>
          </SlideUp>
        </Stack>
      </Container>
    </Section>
  );
}