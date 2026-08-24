'use client';

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Mail, Lock, User, Building, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Container, Section } from '../../components/layout/Container';
import { SlideUp, ScaleIn } from '../../components/3d/Transitions';
import { cn } from '../../lib/utils';
import { registerSchema } from '../../utils/schemas';
import { useAuthStore } from '../../store';
import api, { endpoints } from '../../lib/api';
import toast from 'react-hot-toast';

type RegisterForm = {
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'hospital_staff' | 'vitalbytes_staff';
  hospitalName: string;
  hospitalAddress: string;
  hospitalCity: string;
  hospitalState: string;
  hospitalPhone: string;
  hospitalEmail: string;
  hospitalLicense: string;
  hospitalDescription: string;
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'customer' | 'hospital_staff' | 'vitalbytes_staff'>('customer');

  const { register, handleSubmit, watch, setError, formState: { errors } } = useForm<RegisterForm>({
    resolver: (values) => {
      const result = registerSchema.safeParse(values);
      if (!result.success) {
        return { errors: result.error.flatten().fieldErrors };
      }
      return { values };
    },
    defaultValues: {
      role: 'customer',
      phone: '',
      hospitalName: '',
      hospitalAddress: '',
      hospitalCity: '',
      hospitalState: '',
      hospitalPhone: '',
      hospitalEmail: '',
      hospitalLicense: '',
      hospitalDescription: '',
    },
  });

  const password = watch('password');

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      const submitData = {
        email: data.email,
        password: data.password,
        fullName: data.fullName,
        phone: data.phone || undefined,
        role: selectedRole,
        ...(selectedRole === 'hospital_staff' && {
          hospitalData: {
            name: data.hospitalName,
            address: data.hospitalAddress,
            city: data.hospitalCity,
            state: data.hospitalState,
            phone: data.hospitalPhone,
            email: data.hospitalEmail,
            licenseNumber: data.hospitalLicense,
            description: data.hospitalDescription || undefined,
          },
        }),
      };

      const response = await api.post(endpoints.auth.register, submitData);
      const { user, accessToken } = response.data.data;

      localStorage.setItem('vb_access_token', accessToken);
      localStorage.setItem('vb_user', JSON.stringify(user));
      setUser(user);

      toast.success('Account created successfully!');
      navigate(selectedRole === 'customer' ? '/dashboard' : selectedRole === 'hospital_staff' ? '/hospital' : '/staff');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      const message = err.response?.data?.error || 'Registration failed';
      setError('email', { type: 'manual', message });
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const roleOptions = [
    { value: 'customer', label: 'Patient / General User', description: 'Access symptom checker, book appointments, track health' },
    { value: 'hospital_staff', label: 'Hospital / Clinic Staff', description: 'Manage doctors, appointments, patient records' },
    { value: 'vitalbytes_staff', label: 'VitalBytes Internal Staff', description: 'Admin console, hospital approvals, platform analytics' },
  ];

  return (
    <Section className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12" size="lg">
      <Container>
        <div className="max-w-2xl w-full">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6" aria-label="VitalBytes Home">
              <div className="w-10 h-10 rounded-lg bg-vital-500 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="font-display font-semibold text-heading-lg text-text-primary">VitalBytes</span>
            </Link>
            <h1 className="font-display text-display-sm text-text-primary font-bold">Create your account</h1>
            <p className="mt-2 text-body text-text-secondary">Join thousands managing their health with VitalBytes</p>
          </div>

          <Card variant="hover" padding="lg">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="label">Account Type</label>
                <div className="grid grid-cols-3 gap-3">
                  {roleOptions.map((role) => (
                    <label
                      key={role.value}
                      className={cn(
                        'relative cursor-pointer',
                        selectedRole === role.value ? 'ring-2 ring-vital-500' : 'ring-1 ring-border-light dark:ring-border-dark'
                      )}
                    >
                      <input
                        type="radio"
                        value={role.value}
                        checked={selectedRole === role.value}
                        onChange={() => setSelectedRole(role.value)}
                        className="sr-only"
                      />
                      <div className="p-4 rounded-lg bg-surface-DEFAULT dark:bg-surface-dark border transition-all duration-fast hover:border-vital-300 dark:hover:border-vital-700">
                        <div className="font-medium text-text-primary">{role.label}</div>
                        <div className="text-body-xs text-text-muted mt-1">{role.description}</div>
                        {selectedRole === role.value && (
                          <div className="absolute -top-2 -right-2 w-5 h-5 bg-vital-500 rounded-full flex items-center justify-center">
                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  {...register('fullName')}
                  label="Full Name"
                  placeholder="John Doe"
                  icon={<User className="w-5 h-5" />}
                  error={errors.fullName?.message}
                  disabled={isLoading}
                  autoComplete="name"
                />
                <Input
                  {...register('email')}
                  type="email"
                  label="Email"
                  placeholder="you@example.com"
                  icon={<Mail className="w-5 h-5" />}
                  error={errors.email?.message}
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>

              <Input
                {...register('phone')}
                type="tel"
                label="Phone (optional)"
                placeholder="+1 (555) 000-0000"
                icon={<User className="w-5 h-5" />}
                disabled={isLoading}
                autoComplete="tel"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  label="Password"
                  placeholder="••••••••"
                  icon={<Lock className="w-5 h-5" />}
                  error={errors.password?.message}
                  disabled={isLoading}
                  autoComplete="new-password"
                  endIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-text-muted hover:text-text-primary transition-colors"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  }
                />
                <Input
                  {...register('confirmPassword')}
                  type={showConfirmPassword ? 'text' : 'password'}
                  label="Confirm Password"
                  placeholder="••••••••"
                  icon={<Lock className="w-5 h-5" />}
                  error={errors.confirmPassword?.message}
                  disabled={isLoading}
                  autoComplete="new-password"
                  endIcon={
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="text-text-muted hover:text-text-primary transition-colors"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  }
                />
              </div>

              {selectedRole === 'hospital_staff' && (
                <div className="space-y-4 pt-4 border-t border-border-light dark:border-border-dark">
                  <h3 className="font-display text-heading-sm text-text-primary">Hospital Information</h3>
                  <p className="text-body-sm text-text-muted">Required for hospital staff accounts</p>

                  <Input
                    {...register('hospitalName')}
                    label="Hospital Name"
                    placeholder="City General Hospital"
                    icon={<Building className="w-5 h-5" />}
                    error={errors.hospitalName?.message}
                    disabled={isLoading}
                  />

                  <Input
                    {...register('hospitalAddress')}
                    label="Address"
                    placeholder="123 Medical Center Dr"
                    disabled={isLoading}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      {...register('hospitalCity')}
                      label="City"
                      placeholder="San Francisco"
                      disabled={isLoading}
                    />
                    <Input
                      {...register('hospitalState')}
                      label="State"
                      placeholder="CA"
                      disabled={isLoading}
                    />
                    <Input
                      {...register('hospitalPhone')}
                      label="Phone"
                      placeholder="+1 (555) 100-0000"
                      disabled={isLoading}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      {...register('hospitalEmail')}
                      type="email"
                      label="Hospital Email"
                      placeholder="info@hospital.com"
                      icon={<Mail className="w-5 h-5" />}
                      disabled={isLoading}
                    />
                    <Input
                      {...register('hospitalLicense')}
                      label="License Number"
                      placeholder="HOSP-001"
                      disabled={isLoading}
                    />
                  </div>

                  <Input
                    {...register('hospitalDescription')}
                    label="Description (optional)"
                    placeholder="Brief description of your hospital"
                    as="textarea"
                    rows={3}
                    disabled={isLoading}
                  />
                </div>
              )}

              {errors.email?.message && (
                <div className="flex items-center gap-2 text-body-sm text-status-error bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errors.email.message}</span>
                </div>
              )}

              <div className="flex items-start gap-2">
                <input type="checkbox" id="terms" required className="mt-1 w-4 h-4 rounded border-navy-300 text-vital-500 focus:ring-vital-500" />
                <label htmlFor="terms" className="text-body-sm text-text-secondary">
                  I agree to the{' '}
                  <Link href="#" className="link">Terms of Service</Link>{' '}
                  and{' '}
                  <Link href="#" className="link">Privacy Policy</Link>
                </label>
              </div>

              <Button type="submit" fullWidth size="lg" loading={isLoading}>
                {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                Create Account
              </Button>
            </form>
          </Card>

          <p className="mt-6 text-center text-body-sm text-text-secondary">
            Already have an account?{' '}
            <Link to="/login" className="link font-medium">Sign in</Link>
          </p>

          <div className="mt-4 text-center">
            <p className="text-caption text-text-muted">
              <strong className="text-status-error">Important:</strong> This is not a medical diagnosis tool.
              Consult a licensed doctor for confirmation.
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}