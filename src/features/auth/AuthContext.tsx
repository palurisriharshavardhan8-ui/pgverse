import { createContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const DEMO_USER_STORAGE_KEY = 'pgverse_demo_user_v1';

export interface AuthContextValue {
  session: Session | null;
  user: User | null;
  loading: boolean;
  isDemoMode: boolean;
  signInDemo: (email: string) => void;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadDemoUser(): User | null {
  try {
    const raw = localStorage.getItem(DEMO_USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [demoUser, setDemoUser] = useState<User | null>(() =>
    isSupabaseConfigured ? null : loadDemoUser(),
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    let mounted = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (mounted) {
        setSession(nextSession);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signInDemo = (email: string) => {
    const fakeUser = {
      id: 'demo-owner-001',
      email,
      aud: 'authenticated',
      role: 'authenticated',
      app_metadata: {},
      user_metadata: { full_name: email.split('@')[0] ?? 'Operator' },
      created_at: new Date().toISOString(),
    } as User;
    try {
      localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(fakeUser));
    } catch {
      // ignore
    }
    setDemoUser(fakeUser);
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    try {
      localStorage.removeItem(DEMO_USER_STORAGE_KEY);
    } catch {
      // ignore
    }
    setSession(null);
    setDemoUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? demoUser,
        loading,
        isDemoMode: !isSupabaseConfigured,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
