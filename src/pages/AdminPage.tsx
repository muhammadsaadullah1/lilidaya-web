import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Database,
  Diamond,
  Loader2,
  Lock,
  Megaphone,
  RefreshCw,
  Search,
  ShieldCheck,
  ShieldPlus,
  Trash2,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useAdmin } from '../hooks/useAdmin';
import { useToast } from '../context/ToastContext';
import Avatar from '../components/Avatar';
import Modal, { ConfirmDialog } from '../components/Modal';
import { Spinner } from '../components/Spinner';
import { avatarLetter, cn, emitBadgesRefresh, timeAgo } from '../lib/utils';

interface AdminProfile {
  id: string;
  email?: string;
  name?: string;
  full_name?: string;
  is_premium?: boolean;
  is_admin?: boolean;
  created_at?: string;
}

interface AdminEntry {
  id: string;
  title?: string;
  type?: string;
  entry_date?: string;
  created_at: string;
  user_id: string;
  is_favorite?: boolean;
}

const SETUP_STEPS = [
  'Open your Supabase Dashboard → SQL Editor.',
  'Paste and run the SQL in supabase/migrations/20261212000000_admin_panel.sql from this repo.',
  'Come back here and press “Claim admin access” (works only while no admin exists).',
  'Alternatively set VITE_ADMIN_EMAILS in .env to your email and restart the dev server.',
];

export default function AdminPage() {
  const { user } = useAuth();
  const { isAdmin, loading } = useAdmin();
  const { toast } = useToast();

  const [tab, setTab] = useState<'overview' | 'users' | 'memories' | 'broadcast' | 'setup'>('overview');
  const [stats, setStats] = useState<{ label: string; value: number | null }[]>([]);
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);
  const [entries, setEntries] = useState<AdminEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [claimBusy, setClaimBusy] = useState(false);
  const [deleteUserTarget, setDeleteUserTarget] = useState<AdminProfile | null>(null);
  const [deleteEntryTarget, setDeleteEntryTarget] = useState<AdminEntry | null>(null);
  const [broadcast, setBroadcast] = useState({ title: '', body: '' });
  const [sending, setSending] = useState(false);
  const [dbReady, setDbReady] = useState(true);

  const loadAll = useCallback(async () => {
    setRefreshing(true);
    try {
      const countTables = [
        ['Users', 'profiles'],
        ['Memories', 'journal_entries'],
        ['Photos & media', 'journal_media'],
        ['Capsules', 'capsules'],
        ['Friend requests', 'friend_requests'],
        ['Notifications', 'notifications'],
      ] as const;

      const results = await Promise.all(countTables.map(([, table]) => supabase.from(table).select('id', { count: 'exact', head: true })));
      setStats(countTables.map(([label], i) => ({ label, value: results[i].count ?? null })));

      const [{ data: profileRows, error: profileErr }, { data: entryRows }] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(200),
        supabase
          .from('journal_entries')
          .select('id, title, type, entry_date, created_at, user_id, is_favorite')
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

      if (profileErr) setDbReady(false);
      setProfiles((profileRows || []) as AdminProfile[]);
      setEntries((entryRows || []) as AdminEntry[]);
    } catch (e) {
      console.error(e);
      setDbReady(false);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) loadAll();
  }, [isAdmin, loadAll]);

  const profileById = useMemo(() => {
    const map = new Map<string, AdminProfile>();
    profiles.forEach((p) => map.set(p.id, p));
    return map;
  }, [profiles]);

  const claimAdmin = async () => {
    setClaimBusy(true);
    try {
      const { data, error } = await supabase.rpc('claim_admin');
      if (error) {
        toast('Admin setup SQL has not been applied yet. See the Setup tab.', 'error');
        setTab('setup');
        return;
      }
      if (data === true) {
        toast('You are now an admin 🌸', 'success');
        window.location.reload();
      } else {
        toast('An admin already exists. Ask them to promote your account.', 'error');
      }
    } finally {
      setClaimBusy(false);
    }
  };

  const togglePremium = async (p: AdminProfile) => {
    setBusy(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_premium: !p.is_premium })
        .eq('id', p.id);
      if (error) throw error;
      setProfiles((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_premium: !p.is_premium } : x)));
      toast(`Premium ${!p.is_premium ? 'enabled' : 'disabled'} for ${p.email || p.id}`, 'success');
    } catch {
      toast('Could not update premium. Admin update policy may be missing.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const toggleAdmin = async (p: AdminProfile) => {
    setBusy(true);
    try {
      const { error } = await supabase.rpc('admin_set_admin', { p_target: p.id, p_value: !p.is_admin });
      if (error) throw error;
      setProfiles((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_admin: !p.is_admin } : x)));
      toast(!p.is_admin ? 'Admin access granted' : 'Admin access removed', 'success');
    } catch (e: any) {
      toast(e?.message || 'Could not change admin access. Run the setup SQL first.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const removeUser = async () => {
    if (!deleteUserTarget) return;
    setBusy(true);
    try {
      const { error } = await supabase.rpc('admin_delete_user', { p_target: deleteUserTarget.id });
      if (error) throw error;
      setProfiles((prev) => prev.filter((x) => x.id !== deleteUserTarget.id));
      toast('User account deleted', 'success');
      setDeleteUserTarget(null);
    } catch (e: any) {
      toast(e?.message || 'Could not delete user. Run the setup SQL first.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const removeEntry = async () => {
    if (!deleteEntryTarget) return;
    setBusy(true);
    try {
      const { error } = await supabase.from('journal_entries').delete().eq('id', deleteEntryTarget.id);
      if (error) throw error;
      setEntries((prev) => prev.filter((x) => x.id !== deleteEntryTarget.id));
      toast('Memory deleted', 'success');
      setDeleteEntryTarget(null);
    } catch {
      toast('Could not delete memory. Admin delete policy may be missing.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const sendBroadcast = async () => {
    const title = broadcast.title.trim();
    const body = broadcast.body.trim();
    if (!title || !body) {
      toast('Add a title and message.', 'error');
      return;
    }
    setSending(true);
    try {
      const { data: targets } = await supabase.from('profiles').select('id');
      if (!targets?.length) {
        toast('No users found.', 'error');
        return;
      }
      const rows = targets.map((t: any) => ({ user_id: t.id, title, body, is_read: false }));
      const { error } = await supabase.from('notifications').insert(rows);
      if (error) throw error;
      setBroadcast({ title: '', body: '' });
      emitBadgesRefresh();
      toast(`Notification sent to ${rows.length} users`, 'success');
    } catch {
      toast('Broadcast failed. Admin insert policy may be missing.', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <Spinner label="Checking admin access…" />;

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg animate-fadeUp py-12 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-white/[0.08] bg-ink-card text-faint">
          <Lock size={28} />
        </span>
        <h1 className="mt-5 font-serif text-3xl italic text-cream">Admin access required</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          This area is reserved for the app owner. If you are the owner, you can claim admin access —
          this only works while no admin exists, or by adding your email to <code className="rounded bg-ink-input px-1 py-0.5 text-[11px] text-sakura">VITE_ADMIN_EMAILS</code>.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button onClick={claimAdmin} disabled={claimBusy} className="btn-primary w-full">
            {claimBusy ? <Loader2 size={16} className="animate-spin" /> : <ShieldPlus size={16} />}
            Claim admin access
          </button>
          <button onClick={() => setTab('setup')} className="btn-secondary w-full">
            View setup instructions
          </button>
          <Link to="/home" className="text-xs text-faint transition hover:text-cream">
            Back to app
          </Link>
        </div>

        {tab === 'setup' && (
          <div className="card mt-6 p-5 text-left">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-cream">
              <Database size={16} className="text-sakura" /> Enable the admin panel
            </p>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
              {SETUP_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </div>
        )}
      </div>
    );
  }

  const q = search.trim().toLowerCase();
  const filteredUsers = q
    ? profiles.filter(
        (p) =>
          p.email?.toLowerCase().includes(q) ||
          p.name?.toLowerCase().includes(q) ||
          p.full_name?.toLowerCase().includes(q),
      )
    : profiles;
  const filteredEntries = q
    ? entries.filter(
        (e) =>
          e.title?.toLowerCase().includes(q) ||
          profileById.get(e.user_id)?.email?.toLowerCase().includes(q),
      )
    : entries;

  const TABS = [
    { key: 'overview', label: 'Overview', icon: Activity },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'memories', label: 'Memories', icon: Database },
    { key: 'broadcast', label: 'Broadcast', icon: Megaphone },
    { key: 'setup', label: 'Setup', icon: ShieldCheck },
  ] as const;

  return (
    <div className="animate-fadeUp">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck size={20} className="text-sakura" />
            <h1 className="page-title">Admin panel</h1>
          </div>
          <p className="mt-1 text-sm text-muted">
            Platform overview and moderation · signed in as {user?.email}
          </p>
        </div>
        <button onClick={loadAll} disabled={refreshing} className="btn-secondary h-10 px-4 text-sm">
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      {!dbReady && (
        <div className="mb-4 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3 text-xs leading-relaxed text-gold/90">
          Some admin queries are restricted by row-level security. Run the setup SQL from the Setup tab
          to unlock full platform visibility.
        </div>
      )}

      {/* Tabs */}
      <div className="no-scrollbar mb-6 flex gap-1.5 overflow-x-auto rounded-2xl border border-white/[0.06] bg-ink-card p-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition sm:flex-1 sm:justify-center',
                tab === t.key ? 'bg-sakura/12 text-sakura' : 'text-muted hover:text-cream',
              )}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {stats.map((s) => (
              <div key={s.label} className="card px-4 py-4">
                <p className="text-2xl font-extrabold text-sakura">{s.value ?? '—'}</p>
                <p className="mt-0.5 text-[11px] text-muted">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card p-5">
              <p className="mb-3 text-sm font-semibold text-cream">Newest users</p>
              <div className="space-y-1">
                {profiles.slice(0, 6).map((p) => (
                  <div key={p.id} className="flex items-center gap-2.5 rounded-xl px-1 py-2">
                    <Avatar letter={avatarLetter(p.full_name || p.name, p.email)} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-cream">{p.email || p.id}</p>
                      <p className="text-[10px] text-faint">{p.created_at ? timeAgo(p.created_at) : ''}</p>
                    </div>
                    {p.is_admin && <ShieldCheck size={13} className="text-sakura" />}
                    {p.is_premium && <Diamond size={13} className="text-gold" />}
                  </div>
                ))}
                {profiles.length === 0 && <p className="py-3 text-xs text-faint">No users visible.</p>}
              </div>
            </div>

            <div className="card p-5">
              <p className="mb-3 text-sm font-semibold text-cream">Latest memories</p>
              <div className="space-y-1">
                {entries.slice(0, 6).map((e) => (
                  <div key={e.id} className="flex items-center gap-2.5 rounded-xl px-1 py-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sakura/10 text-sm">
                      🌸
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-cream">{e.title || 'Untitled memory'}</p>
                      <p className="truncate text-[10px] text-faint">
                        {profileById.get(e.user_id)?.email || e.user_id.slice(0, 8)} · {e.entry_date || timeAgo(e.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
                {entries.length === 0 && <p className="py-3 text-xs text-faint">No memories visible.</p>}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button onClick={() => setTab('memories')} className="btn-secondary h-10 px-4 text-sm">
              <Database size={14} /> Moderate memories
            </button>
            <button onClick={() => setTab('broadcast')} className="btn-secondary h-10 px-4 text-sm">
              <Megaphone size={14} /> Send notification
            </button>
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div>
          <div className="relative mb-4">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search users by email or name…" className="input pl-10" />
          </div>
          <div className="space-y-2">
            {filteredUsers.map((p) => (
              <div key={p.id} className="card flex flex-wrap items-center gap-3 p-3.5">
                <Avatar letter={avatarLetter(p.full_name || p.name, p.email)} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-1.5 truncate text-sm font-semibold text-cream">
                    {p.email || p.id}
                    {p.is_admin && (
                      <span className="rounded-full bg-sakura/15 px-1.5 py-0.5 text-[9px] font-bold text-sakura">ADMIN</span>
                    )}
                    {p.is_premium && (
                      <span className="rounded-full bg-gold/15 px-1.5 py-0.5 text-[9px] font-bold text-gold">PREMIUM</span>
                    )}
                  </p>
                  <p className="truncate text-[11px] text-faint">
                    {p.full_name || p.name || 'No name'} · joined {p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => togglePremium(p)}
                    disabled={busy}
                    className="rounded-full border border-ink-border px-2.5 py-1 text-[10px] font-semibold text-muted transition hover:border-gold/40 hover:text-gold disabled:opacity-40"
                  >
                    {p.is_premium ? 'Remove premium' : 'Make premium'}
                  </button>
                  <button
                    onClick={() => toggleAdmin(p)}
                    disabled={busy || p.id === user?.id}
                    className="rounded-full border border-ink-border px-2.5 py-1 text-[10px] font-semibold text-muted transition hover:border-sakura/40 hover:text-sakura disabled:opacity-30"
                    title={p.id === user?.id ? 'You cannot change your own admin flag' : undefined}
                  >
                    {p.is_admin ? 'Remove admin' : 'Make admin'}
                  </button>
                  <button
                    onClick={() => setDeleteUserTarget(p)}
                    disabled={busy || p.id === user?.id}
                    className="icon-btn h-8 w-8 text-[#E88899] disabled:opacity-30"
                    title="Delete user"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
            {filteredUsers.length === 0 && <p className="py-10 text-center text-sm text-faint">No users found.</p>}
          </div>
        </div>
      )}

      {/* MEMORIES */}
      {tab === 'memories' && (
        <div>
          <div className="relative mb-4">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search memories by title or user email…" className="input pl-10" />
          </div>
          <div className="space-y-2">
            {filteredEntries.map((e) => (
              <div key={e.id} className="card flex items-center gap-3 p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sakura/10 text-sm">🌸</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-cream">{e.title || 'Untitled memory'}</p>
                  <p className="truncate text-[11px] text-faint">
                    {profileById.get(e.user_id)?.email || e.user_id.slice(0, 8)} · {e.entry_date || ''} · {e.type || 'memory'}
                  </p>
                </div>
                <button onClick={() => setDeleteEntryTarget(e)} className="icon-btn h-8 w-8 text-[#E88899]" title="Delete memory">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {filteredEntries.length === 0 && <p className="py-10 text-center text-sm text-faint">No memories found.</p>}
          </div>
        </div>
      )}

      {/* BROADCAST */}
      {tab === 'broadcast' && (
        <div className="mx-auto max-w-xl">
          <div className="card p-5">
            <p className="mb-1 flex items-center gap-2 text-sm font-semibold text-cream">
              <Megaphone size={16} className="text-sakura" /> Send an in-app notification
            </p>
            <p className="mb-4 text-xs leading-relaxed text-muted">
              Delivered instantly to every user's Notifications screen (requires the admin insert
              policy from the setup SQL).
            </p>
            <label className="label">Title</label>
            <input
              value={broadcast.title}
              onChange={(e) => setBroadcast((b) => ({ ...b, title: e.target.value }))}
              placeholder="A gentle reminder 🌸"
              className="input"
            />
            <label className="label mt-4">Message</label>
            <textarea
              value={broadcast.body}
              onChange={(e) => setBroadcast((b) => ({ ...b, body: e.target.value }))}
              placeholder="Write something kind…"
              rows={4}
              className="textarea"
            />
            <button onClick={sendBroadcast} disabled={sending} className="btn-primary mt-4 w-full">
              {sending ? <Loader2 size={16} className="animate-spin" /> : <Megaphone size={16} />}
              {sending ? 'Sending…' : 'Send to all users'}
            </button>
          </div>
        </div>
      )}

      {/* SETUP */}
      {tab === 'setup' && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="card p-5">
            <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-cream">
              <Database size={16} className="text-sakura" /> Enable full admin capabilities
            </p>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted">
              {SETUP_STEPS.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <div className="mt-4 rounded-2xl bg-ink-input px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-faint">Migration file</p>
              <p className="mt-1 font-mono text-xs text-sakura">supabase/migrations/20261212000000_admin_panel.sql</p>
            </div>
          </div>
          <div className="card p-5">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-cream">
              <UserCog size={16} className="text-lavender" /> What the SQL enables
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
              <li>profiles.is_admin flag + claim_admin() bootstrap</li>
              <li>Admin read/update/delete policies across all tables</li>
              <li>Protection so users can’t promote themselves</li>
              <li>admin_set_admin() and admin_delete_user() functions</li>
              <li>Admin insert policy for broadcast notifications</li>
            </ul>
          </div>
          <div className="flex gap-2.5">
            <button onClick={loadAll} disabled={refreshing} className="btn-secondary flex-1">
              <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} /> Re-check access
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteUserTarget}
        onClose={() => setDeleteUserTarget(null)}
        onConfirm={removeUser}
        title="Delete user account"
        message={`Permanently delete ${deleteUserTarget?.email || deleteUserTarget?.id}? Their journal entries and data will be removed. This cannot be undone.`}
        confirmLabel="Delete user"
        danger
        busy={busy}
      />
      <ConfirmDialog
        open={!!deleteEntryTarget}
        onClose={() => setDeleteEntryTarget(null)}
        onConfirm={removeEntry}
        title="Delete memory"
        message={`Delete “${deleteEntryTarget?.title || 'Untitled memory'}” from ${profileById.get(deleteEntryTarget?.user_id || '')?.email || 'this user'}? This cannot be undone.`}
        confirmLabel="Delete memory"
        danger
        busy={busy}
      />
    </div>
  );
}
