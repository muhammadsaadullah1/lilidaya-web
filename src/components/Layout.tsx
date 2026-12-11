import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Map,
  PlusCircle,
  Compass,
  Users,
  User,
  Bell,
  LogOut,
  Sparkles,
  Diamond,
  ShieldCheck,
} from 'lucide-react';
import { supabase, db } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { avatarLetter, cn } from '../lib/utils';
import { isEnvAdmin } from '../config/site';
import Avatar from './Avatar';

type Badge = 'unread' | 'friends' | undefined;

const NAV: { to: string; label: string; icon: typeof Home; badge?: Badge }[] = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/entries', label: 'Entries', icon: Map },
  { to: '/write', label: 'Write', icon: PlusCircle },
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/friends', label: 'Friends', icon: Users, badge: 'friends' },
  { to: '/profile', label: 'Profile', icon: User, badge: 'unread' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [pending, setPending] = useState(0);
  const [premium, setPremium] = useState(false);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;

    const loadCounts = async () => {
      const [u, p, profile] = await Promise.all([
        db.getUnreadCount(user.id),
        db.getPendingRequestCount(user.id),
        supabase.from('profiles').select('*').eq('id', user.id).single(),
      ]);
      if (!active) return;
      setUnread(u);
      setPending(p);
      setPremium(!!(profile.data as any)?.is_premium);
      setAdmin(!!(profile.data as any)?.is_admin || isEnvAdmin(user.email));
    };

    loadCounts();

    const channel = supabase
      .channel('web-badges')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, loadCounts)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'friend_requests', filter: `recipient_id=eq.${user.id}` }, loadCounts)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: `id=eq.${user.id}` }, loadCounts)
      .subscribe();

    const onRefresh = () => loadCounts();
    window.addEventListener('badges:refresh', onRefresh);
    window.addEventListener('focus', onRefresh);

    return () => {
      active = false;
      supabase.removeChannel(channel);
      window.removeEventListener('badges:refresh', onRefresh);
      window.removeEventListener('focus', onRefresh);
    };
  }, [user]);

  const badgeFor = (b: Badge) => (b === 'friends' ? pending : b === 'unread' ? unread : 0);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  if (!user) return <>{children}</>;

  return (
    <div className="min-h-screen">
      {/* ── Desktop sidebar ─────────────────────────── */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/[0.06] bg-ink/70 backdrop-blur-2xl lg:flex">
        <div className="px-6 pb-6 pt-7">
          <NavLink to="/home" className="flex items-center gap-2.5">
            <span className="text-2xl">🌸</span>
            <span className="font-serif text-xl italic text-cream">lilidaya</span>
          </NavLink>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((item) => {
            const Icon = item.icon;
            const count = badgeFor(item.badge);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/write'}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                    isActive
                      ? 'bg-sakura/12 text-sakura'
                      : 'text-muted hover:bg-white/[0.04] hover:text-cream',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={19} className={item.to === '/write' ? 'text-sakura' : undefined} />
                    <span className="flex-1">{item.label}</span>
                    {count > 0 && (
                      <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-sakura px-1.5 text-[10px] font-bold text-ink">
                        {count}
                      </span>
                    )}
                    {isActive && <span className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-sakura" />}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-2 px-3 pb-5">
          <NavLink
            to="/notifications"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                isActive ? 'bg-sakura/12 text-sakura' : 'text-muted hover:bg-white/[0.04] hover:text-cream',
              )
            }
          >
            <span className="relative">
              <Bell size={19} />
              {unread > 0 && (
                <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-sakura ring-2 ring-ink" />
              )}
            </span>
            <span className="flex-1">Notifications</span>
          </NavLink>
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                isActive ? 'bg-sakura/12 text-sakura' : 'text-muted hover:bg-white/[0.04] hover:text-cream',
              )
            }
          >
            <Sparkles size={19} />
            Settings
          </NavLink>
          {admin && (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                  isActive ? 'bg-sakura/12 text-sakura' : 'text-muted hover:bg-white/[0.04] hover:text-cream',
                )
              }
            >
              <ShieldCheck size={19} />
              Admin
            </NavLink>
          )}

          <div className="divider my-3" />

          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.05] bg-ink-card p-3">
            <Avatar letter={avatarLetter(user.email)} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-cream">{user.email?.split('@')[0]}</p>
              <p className="truncate text-[11px] text-faint">
                {premium ? (
                  <span className="inline-flex items-center gap-1 text-gold">
                    <Diamond size={10} /> Premium
                  </span>
                ) : (
                  'Free plan'
                )}
              </p>
            </div>
            <button
              onClick={async () => {
                await signOut();
                navigate('/');
              }}
              className="icon-btn h-9 w-9"
              title="Sign out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile top bar ──────────────────────────── */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/[0.06] bg-ink/85 px-4 py-3 backdrop-blur-2xl lg:hidden">
        <NavLink to="/home" className="flex items-center gap-2">
          <span className="text-lg">🌸</span>
          <span className="font-serif text-lg italic text-cream">lilidaya</span>
        </NavLink>
        <div className="flex items-center gap-1">
          {premium && (
            <span className="mr-1 flex h-8 items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2.5 text-[10px] font-bold tracking-wide text-gold">
              <Diamond size={11} /> PRO
            </span>
          )}
          {admin && (
            <NavLink to="/admin" className="icon-btn" aria-label="Admin panel">
              <ShieldCheck size={19} />
            </NavLink>
          )}
          <NavLink to="/notifications" className="icon-btn relative" aria-label="Notifications">
            <Bell size={19} />
            {unread > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sakura px-1 text-[9px] font-bold text-ink">
                {unread}
              </span>
            )}
          </NavLink>
        </div>
      </header>

      {/* ── Content ─────────────────────────────────── */}
      <div className="lg:pl-64">
        <main className="mx-auto w-full max-w-6xl px-4 pb-10 pt-5 sm:px-6 sm:pt-7 lg:px-10 lg:pb-10">
          {children}

          <div className="mt-14 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 border-t border-white/[0.05] pt-6 pb-20 lg:pb-2">
            {[
              { to: '/privacy', label: 'Privacy' },
              { to: '/terms', label: 'Terms & EULA' },
              { to: '/data-we-collect', label: 'Data we collect' },
              { to: '/age-sustainability', label: 'Age & sustainability' },
              { to: '/delete-account', label: 'Delete account' },
              { to: '/about', label: 'About' },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className="text-[11px] text-faint transition hover:text-muted"
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        </main>
      </div>

      {/* ── Mobile bottom nav ───────────────────────── */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-ink/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden">
        <div className="mx-auto flex max-w-lg items-end justify-around px-2 pt-1.5">
          {NAV.map((item) => {
            const Icon = item.icon;
            const count = badgeFor(item.badge);
            const write = item.to === '/write';
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={write}
                className={({ isActive }) =>
                  cn(
                    'relative flex w-full flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-semibold transition',
                    isActive ? 'text-sakura' : 'text-faint',
                  )
                }
              >
                {({ isActive }) =>
                  write ? (
                    <span className="-mt-4 flex h-12 w-12 items-center justify-center rounded-full bg-sakura text-ink shadow-glow ring-4 ring-ink transition active:scale-95">
                      <PlusCircle size={24} />
                    </span>
                  ) : (
                    <>
                      <span className="relative">
                        <Icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
                        {count > 0 && (
                          <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sakura px-1 text-[9px] font-bold text-ink ring-2 ring-ink">
                            {count}
                          </span>
                        )}
                      </span>
                      <span>{item.label}</span>
                    </>
                  )
                }
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
