import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { isEnvAdmin } from '../config/site';

export function useAdmin() {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setIsAdmin(false);
      setLoading(false);
      return;
    }
    try {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      setIsAdmin(!!(data as any)?.is_admin || isEnvAdmin(user.email));
    } catch {
      setIsAdmin(isEnvAdmin(user.email));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { isAdmin, loading, refresh };
}
