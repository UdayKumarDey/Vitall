'use client';

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, Mail, Lock, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card } from '../../components/ui/Card';
import { Container, Section } from '../../components/layout/Container';
import { SlideUp, ScaleIn } from '../../components/3d/Transitions';
import { cn } from '../../lib/utils';
import { loginSchema } from '../../utils/schemas';
import { useAuthStore } from '../../store';
import api, { endpoints } from '../../lib/api';
import toast from 'react-hot-toast';

type LoginForm = {
  email: string;
  password: string;
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setError } = useForm<LoginForm>({
    resolver: (values) => {
      const result = loginSchema.safeParse(values);
      if (!result.success) {
        return { errors: result.error.flatten().fieldErrors };
      }
      return { values };
    },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const response = await api.post(endpoints.auth.login, data);
      const { user, accessToken } = response.data.data;

      localStorage.setItem('vb_access_token', accessToken);
      localStorage.setItem('vb_user', JSON.stringify(user));
      setUser(user);

      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: string } } };
      const message = err.response?.data?.error || 'Invalid email or password';
      setError('email', { type: 'manual', message });
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Section className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12" size="lg">
      <Container>
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-6" aria-label="VitalBytes Home">
              <div className="w-10 h-10 rounded-lg bg-vital-500 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="font-display font-semibold text-heading-lg text-text-primary">VitalBytes</span>
            </Link>
            <h1 className="font-display text-display-sm text-text-primary font-bold">Welcome back</h1>
            <p className="mt-2 text-body text-text-secondary">Sign in to your account to continue</p>
          </div>

          <Card variant="hover" padding="lg">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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

              <Input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                label="Password"
                placeholder="••••••••"
                icon={<Lock className="w-5 h-5" />}
                error={errors.password?.message}
                disabled={isLoading}
                autoComplete="current-password"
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

              {errors.email?.message && (
                <div className="flex items-center gap-2 text-body-sm text-status-error bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errors.email.message}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-navy-300 text-vital-500 focus:ring-vital-500" />
                  <span className="text-body-sm text-text-secondary">Remember me</span>
                </label>
                <Link to="/forgot-password" className="link text-body-sm">Forgot password?</Link>
              </div>

              <Button type="submit" fullWidth size="lg" loading={isLoading}>
                {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                Sign In
              </Button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border-light dark:border-border-dark" />
                </div>
                <div className="relative flex justify-center text-body-sm">
                  <span className="px-4 bg-surface-DEFAULT dark:bg-surface-dark text-text-muted">Or continue with</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <Button variant="outline" type="button" disabled={isLoading}>
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  Google
                </Button>
                <Button variant="outline" type="button" disabled={isLoading}>
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm0 23.25c-6.205 0-11.25-5.045-11.25-11.25 0-6.205 5.045-11.25 11.25-11.25 6.205 0 11.25 5.045 11.25 11.25 0 6.205-5.045 11.25-11.25 11.25zm-2.25-8.625v3.375h-2.25v-3.375h-2.25v-2.25h2.25v-3.375h2.25v3.375h3.375v2.25h-3.375z"/></svg>
                  Microsoft
                </Button>
              </div>
            </div>
          </Card>

          <p className="mt-6 text-center text-body-sm text-text-secondary">
            Don't have an account?{' '}
            <Link to="/register" className="link font-medium">Create one</Link>
          </p>

          <p className="mt-4 text-center text-caption text-text-muted">
            By signing in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </Container>
    </Section>
  );
}