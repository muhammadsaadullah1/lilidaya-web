import { useCallback, useEffect, useState } from 'react';
import {
  Mail,
  UserRoundMinus,
  Users,
  MailOpen,
  Clock3,
  Check,
  X,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/supabase';
import type { FriendInfo, FriendRequestItem } from '../types';
import Avatar from '../components/Avatar';
import { Spinner } from '../components/Spinner';
import { ConfirmDialog } from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { avatarLetter, cn, emitBadgesRefresh, isValidEmail } from '../lib/utils';

export default function FriendsPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [tab, setTab] = useState<'friends' | 'requests'>('friends');
  const [friends, setFriends] = useState<FriendInfo[]>([]);
  const [requests, setRequests] = useState<FriendRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [sendMsg, setSendMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<FriendInfo | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const [f, r] = await Promise.all([db.getFriends(), db.getFriendRequests()]);
      setFriends((f.data || []) as FriendInfo[]);
      setRequests((r.data || []) as FriendRequestItem[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const incoming = requests.filter((r) => r.direction === 'incoming' && r.status === 'pending');

  const send = async () => {
    const e = email.trim().toLowerCase();
    if (!isValidEmail(e)) {
      setSendMsg({ kind: 'err', text: 'Enter a valid email address.' });
      return;
    }
    setSending(true);
    setSendMsg(null);
    try {
      const { error } = await db.sendFriendRequest(e);
      if (error) {
        const msg = String(error.message || '').toLowerCase();
        const friendly = /no account/.test(msg)
          ? 'No account found with that email.'
          : /yourself/.test(msg)
            ? "You can't add yourself."
            : /pending/.test(msg)
              ? 'A request is already pending with this person.'
              : /already friends/.test(msg)
                ? "You're already friends with this person."
                : 'Could not send the request.';
        setSendMsg({ kind: 'err', text: friendly });
        return;
      }
      setEmail('');
      setSendMsg({ kind: 'ok', text: "Request sent! They'll see it when they open the app." });
      load();
    } catch (e: any) {
      setSendMsg({ kind: 'err', text: e.message || 'Could not send the request.' });
    } finally {
      setSending(false);
    }
  };

  const respond = async (item: FriendRequestItem, accept: boolean) => {
    setBusyId(item.request_id);
    try {
      const { error } = accept
        ? await db.acceptFriendRequest(item.request_id)
        : await db.declineFriendRequest(item.request_id);
      if (error) {
        toast(error.message, 'error');
        return;
      }
      if (accept) toast('You have a new friend 🌸', 'success');
      emitBadgesRefresh();
      load();
    } finally {
      setBusyId(null);
    }
  };

  const cancel = async (item: FriendRequestItem) => {
    setBusyId(item.request_id);
    try {
      await db.cancelFriendRequest(item.request_id);
      load();
    } finally {
      setBusyId(null);
    }
  };

  const remove = async () => {
    if (!removeTarget) return;
    setBusyId(removeTarget.friend_id);
    try {
      const { error } = await db.removeFriend(removeTarget.friend_id);
      if (error) {
        toast(error.message, 'error');
        return;
      }
      toast('Friend removed', 'success');
      setRemoveTarget(null);
      load();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) return <Spinner label="Finding your people…" />;

  return (
    <div className="animate-fadeUp">
      <div className="mb-5">
        <h1 className="page-title">Friends</h1>
        <p className="mt-1 text-sm text-muted">People you keep close</p>
      </div>

      {/* Add friend */}
      <div className="card mb-3 flex flex-col gap-2.5 p-3.5 sm:flex-row">
        <div className="relative flex-1">
          <Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="friend@email.com"
            type="email"
            autoComplete="off"
            className="input pl-11"
          />
        </div>
        <button onClick={send} disabled={sending} className="btn-primary h-12 shrink-0 px-7">
          {sending ? <Loader2 size={16} className="animate-spin" /> : 'Send'}
        </button>
      </div>

      {sendMsg && (
        <div
          className={cn(
            'mb-4 flex items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs',
            sendMsg.kind === 'ok'
              ? 'border-mint/30 bg-mint/[0.08] text-mint'
              : 'border-[#E88899]/30 bg-[#E88899]/[0.08] text-[#E88899]',
          )}
        >
          {sendMsg.kind === 'ok' ? <Check size={14} /> : <X size={14} />}
          {sendMsg.text}
        </div>
      )}

      {/* Segments */}
      <div className="mb-5 flex rounded-2xl border border-white/[0.06] bg-ink-card p-1">
        {(['friends', 'requests'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition',
              tab === t ? 'bg-sakura/12 text-sakura' : 'text-muted hover:text-cream',
            )}
          >
            {t === 'friends' ? <Users size={14} /> : <MailOpen size={14} />}
            {t === 'friends' ? `Friends (${friends.length})` : `Requests (${incoming.length})`}
          </button>
        ))}
      </div>

      {tab === 'friends' ? (
        friends.length === 0 ? (
          <EmptyBlock icon="👥" title="No friends yet" hint="Add a friend by email above — they'll get an invite to accept." />
        ) : (
          <div className="space-y-2.5">
            {friends.map((f) => (
              <div key={f.friend_id} className="card flex items-center gap-3 p-4">
                <Avatar letter={avatarLetter(f.name, f.email)} tone="lavender" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-cream">{f.name || 'Friend'}</p>
                  <p className="truncate text-xs text-muted">
                    {f.email}
                    {f.friend_since
                      ? ` · friends since ${new Date(f.friend_since).toLocaleDateString('en-US', {
                          month: 'short',
                          year: 'numeric',
                        })}`
                      : ''}
                  </p>
                </div>
                <button
                  onClick={() => setRemoveTarget(f)}
                  className="icon-btn shrink-0"
                  title="Remove friend"
                >
                  <UserRoundMinus size={18} />
                </button>
              </div>
            ))}
          </div>
        )
      ) : requests.length === 0 ? (
        <EmptyBlock icon="💌" title="No requests" hint="When someone invites you, it'll show up here to accept or decline." />
      ) : (
        <div className="space-y-2.5">
          {requests.map((r) => (
            <div key={r.request_id} className="card flex items-center gap-3 p-4">
              <Avatar letter={avatarLetter(r.name, r.email)} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-cream">{r.name || r.email}</p>
                <p className="truncate text-xs text-muted">
                  {r.direction === 'incoming'
                    ? 'Wants to be friends'
                    : `Invited · ${new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
                </p>
              </div>
              {r.direction === 'incoming' ? (
                <div className="flex shrink-0 gap-2">
                  <button
                    onClick={() => respond(r, true)}
                    disabled={busyId === r.request_id}
                    className="h-8 rounded-full bg-sakura px-3.5 text-xs font-bold text-ink transition hover:bg-sakura-light disabled:opacity-50"
                  >
                    {busyId === r.request_id ? '…' : 'Accept'}
                  </button>
                  <button
                    onClick={() => respond(r, false)}
                    disabled={busyId === r.request_id}
                    className="h-8 rounded-full bg-ink-input px-3.5 text-xs font-bold text-muted transition hover:text-cream disabled:opacity-50"
                  >
                    Decline
                  </button>
                </div>
              ) : r.status === 'pending' ? (
                <button
                  onClick={() => cancel(r)}
                  disabled={busyId === r.request_id}
                  className="chip shrink-0 border-white/[0.12] text-faint"
                >
                  <Clock3 size={11} /> Pending
                </button>
              ) : (
                <span className="shrink-0 text-xs text-faint">{r.status}</span>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={remove}
        title="Remove friend"
        message={`Remove ${removeTarget?.name || removeTarget?.email} from your friends?`}
        confirmLabel="Remove"
        danger
        busy={!!busyId}
      />
    </div>
  );
}

function EmptyBlock({ icon, title, hint }: { icon: string; title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-20 text-center">
      <span className="text-4xl">{icon}</span>
      <p className="font-semibold text-cream">{title}</p>
      <p className="max-w-xs text-sm leading-relaxed text-muted">{hint}</p>
    </div>
  );
}
