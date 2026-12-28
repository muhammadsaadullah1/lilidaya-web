import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  needsPaywall: boolean;
  paywallLoading: boolean;
  completePaywall: () => Promise<void>;
  activatePremium: () => Promise<void>;
  deleteAccount: () => Promise<{ error: Error | null }>;
  verifyOTP: (email: string, token: string) => Promise<{ error: Error | null }>;
  resendOTP: (email: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsPaywall, setNeedsPaywall] = useState(false);
  const [paywallLoading, setPaywallLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (!session) setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setNeedsPaywall(false);
      setPaywallLoading(false);
      return;
    }

    let cancelled = false;
    setPaywallLoading(true);

    (async () => {
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('onboarding_completed')
          .eq('id', user.id)
          .single();

        if (!cancelled && !error && profile) {
          setNeedsPaywall(!profile.onboarding_completed);
        }
      } catch {
        /* ignore */
      }
      if (!cancelled) setPaywallLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // Best-effort sync of the EULA acceptance timestamp recorded before sign-in
  // (email OTP or Google OAuth) onto the user's profile.
  useEffect(() => {
    if (!user) return;
    try {
      const acceptedAt = localStorage.getItem('lilidaya_eula_accepted_at');
      if (!acceptedAt) return;
      const syncedKey = `lilidaya_eula_synced_${user.id}`;
      if (localStorage.getItem(syncedKey) === acceptedAt) return;
      supabase
        .from('profiles')
        .update({ eula_accepted_at: acceptedAt })
        .eq('id', user.id)
        .then(({ error }) => {
          if (!error) localStorage.setItem(syncedKey, acceptedAt);
        });
    } catch {
      /* ignore storage errors */
    }
  }, [user]);

  const completePaywall = useCallback(async () => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ onboarding_completed: true }).eq('id', user.id);
    if (!error) setNeedsPaywall(false);
  }, [user]);

  const activatePremium = useCallback(async () => {
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ is_premium: true, onboarding_completed: true })
      .eq('id', user.id);
    if (!error) setNeedsPaywall(false);
  }, [user]);

  const verifyOTP = useCallback(async (email: string, token: string) => {
    try {
      const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
      return { error };
    } catch (err: any) {
      return { error: err };
    }
  }, []);

  const resendOTP = useCallback(async (email: string) => {
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: true, emailRedirectTo: undefined },
      });
      return { error };
    } catch (err: any) {
      return { error: err };
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const deleteAccount = useCallback(async () => {
    if (!user) return { error: new Error('No user') };
    try {
      const { error } = await supabase.rpc('delete_user_account');
      if (!error) {
        await supabase.auth.signOut();
      }
      return { error };
    } catch (err: any) {
      return { error: err };
    }
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        loading,
        needsPaywall,
        paywallLoading,
        completePaywall,
        activatePremium,
        deleteAccount,
        verifyOTP,
        resendOTP,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
