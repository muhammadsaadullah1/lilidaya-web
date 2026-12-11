import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, supabase } from '../lib/supabase';
import type { NotificationItem } from '../types';
import { Spinner } from '../components/Spinner';
import { useToast } from '../context/ToastContext';
import { cn, emitBadgesRefresh, timeAgo } from '../lib/utils';

export default function NotificationsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const { data } = await db.getNotifications(user.id);
      setItems((data || []) as NotificationItem[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
    if (!user) return;
    const channel = supabase
      .channel('web-notifications-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` },
        () => load(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, load]);

  const markAll = async () => {
    if (!user) return;
    await db.markAllNotificationsRead(user.id);
    setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    emitBadgesRefresh();
    toast('All notifications read', 'success');
  };

  const open = async (item: NotificationItem) => {
    if (item.is_read) return;
    await db.markNotificationRead(item.id);
    setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)));
    emitBadgesRefresh();
  };

  const unreadCount = items.filter((n) => !n.is_read).length;

  if (loading) return <Spinner label="Checking notifications…" />;

  return (
    <div className="mx-auto max-w-2xl animate-fadeUp">
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => nav(-1)} className="icon-btn -ml-2" aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1 className="flex-1 text-2xl font-bold text-cream">Notifications</h1>
        {unreadCount > 0 && (
          <button onClick={markAll} className="text-xs font-bold text-sakura transition hover:text-sakura-light">
            Mark all read
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <span className="text-4xl">🔔</span>
          <p className="font-semibold text-cream">All caught up</p>
          <p className="text-sm text-muted">You have no notifications right now.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((n) => (
            <button
              key={n.id}
              onClick={() => open(n)}
              className={cn(
                'card relative flex w-full items-start gap-3 p-4 text-left transition',
                !n.is_read && 'border-sakura/20',
              )}
            >
              {!n.is_read && <span className="absolute right-4 top-4 h-2 w-2 rounded-full bg-sakura" />}
              <span
                className={cn(
                  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                  n.is_read ? 'bg-ink-input text-muted' : 'bg-sakura/15 text-sakura',
                )}
              >
                <Sparkles size={17} />
              </span>
              <span className="min-w-0 flex-1 pr-4">
                <span className="block text-sm font-semibold text-cream">{n.title || 'lilidaya'}</span>
                {n.body && <span className="mt-0.5 block text-sm leading-relaxed text-muted">{n.body}</span>}
                <span className="mt-1.5 block text-[11px] text-faint">{timeAgo(n.created_at)}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
