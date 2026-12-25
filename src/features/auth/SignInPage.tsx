import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, StatusBadge } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { signInSchema, type SignInValues } from '@/features/organizations/schemas';
import { useAuth } from '@/features/auth/useAuth';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export function SignInPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { signInDemo } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: 'owner@pgverse.in',
      password: 'password123',
    },
  });

  const onSubmit = async (values: SignInValues) => {
    setServerError(null);
    if (!isSupabaseConfigured) {
      signInDemo(values.email);
      navigate('/app');
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    if (error) {
      setServerError(error.message);
      return;
    }
    navigate('/app');
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <Card className="space-y-6 p-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="font-display text-xl font-bold text-[#15171c]">{t('auth.title')}</h1>
            <p className="mt-1 text-xs text-[#63676f]">
              {isSupabaseConfigured
                ? 'Sign in with your verified Supabase account.'
                : 'Local Demo Mode active — sign in instantly or connect .env.local for live Supabase.'}
            </p>
          </div>
          <StatusBadge
            label={isSupabaseConfigured ? 'Live Auth' : 'Demo Auth'}
            tone={isSupabaseConfigured ? 'success' : 'info'}
          />
        </div>

        {serverError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
          >
            {serverError}
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-slate-700">
              {t('auth.email')}
            </label>
            <input
              id="email"
              type="email"
              {...register('email')}
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#3e31f3] focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-slate-700">
              {t('auth.password')}
            </label>
            <input
              id="password"
              type="password"
              {...register('password')}
              className="mt-1 block w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#3e31f3] focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : t('auth.submit')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
