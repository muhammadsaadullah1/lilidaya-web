import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  ChevronRight,
  Diamond,
  Flower2,
  LogOut,
  Lock,
  Bell,
  Settings,
  Tag as TagIcon,
  UserRound,
  Trash2,
  Check,
  Sparkles,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, supabase } from '../lib/supabase';
import type { Streak, UserProfile } from '../types';
import { MoodColors } from '../types';
import Avatar from '../components/Avatar';
import { Spinner } from '../components/Spinner';
import { useToast } from '../context/ToastContext';
import { avatarLetter, cn } from '../lib/utils';

const MOOD_FLOWERS: { key: keyof typeof MoodColors; emoji: string }[] = [
  { key: 'amazing', emoji: '🌸' },
  { key: 'good', emoji: '🌼' },
  { key: 'okay', emoji: '🌿' },
  { key: 'bad', emoji: '🍂' },
  { key: 'terrible', emoji: '🥀' },
];

export default function ProfilePage() {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [entryCount, setEntryCount] = useState(0);
  const [photoCount, setPhotoCount] = useState(0);
  const [tags, setTags] = useState<{ id: string; name: string }[]>([]);
  const [people, setPeople] = useState<{ id: string; name: string }[]>([]);
  const [newTag, setNewTag] = useState('');
  const [newPerson, setNewPerson] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const [profileRes, streakRes, count, photos, tagsRes, peopleRes, premiumRes] = await Promise.all([
        db.getUserProfile(user.id),
        db.getStreak(user.id),
        db.getEntryCount(user.id),
        db.getTotalPhotos(user.id),
        db.getTags(user.id),
        db.getPeople(user.id),
        supabase.from('profiles').select('is_premium, onboarding_completed').eq('id', user.id).single(),
      ]);
      if (profileRes.data) setProfile(profileRes.data as UserProfile);
      if ((premiumRes.data as any)?.is_premium != null) {
        setProfile((prev) => (prev ? { ...prev, is_premium: (premiumRes.data as any).is_premium } : prev));
      }
      setStreak((streakRes.data || null) as Streak | null);
      setEntryCount(count);
      setPhotoCount(photos);
      setTags((tagsRes.data || []) as { id: string; name: string }[]);
      setPeople((peopleRes.data || []) as { id: string; name: string }[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const addTag = async () => {
    const name = newTag.trim();
    if (!user || !name) return;
    const { data, error } = await db.createTag(user.id, name);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    if (data) {
      setTags((prev) => [...prev, data as { id: string; name: string }]);
      setNewTag('');
    }
  };

  const removeTag = async (id: string) => {
    await db.deleteTag(id);
    setTags((prev) => prev.filter((t) => t.id !== id));
  };

  const addPerson = async () => {
    const name = newPerson.trim();
    if (!user || !name) return;
    const { data, error } = await db.createPerson(user.id, name);
    if (error) {
      toast(error.message, 'error');
      return;
    }
    if (data) {
      setPeople((prev) => [...prev, data as { id: string; name: string }]);
      setNewPerson('');
    }
  };

  const removePerson = async (id: string) => {
    await db.deletePerson(id);
    setPeople((prev) => prev.filter((p) => p.id !== id));
  };

  if (loading) return <Spinner label="Loading your profile…" />;

  const displayName = profile?.full_name || profile?.name || user?.email?.split('@')[0] || 'Friend';
  const joinedDate = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Unknown';
  const premium = !!profile?.is_premium;

  return (
    <div className="animate-fadeUp">
      <h1 className="page-title mb-6">Profile</h1>

      {/* Identity */}
      <div className="mb-6 flex flex-col items-center text-center">
        <Avatar letter={avatarLetter(profile?.full_name || profile?.name, user?.email)} size="xl" />
        <h2 className="mt-3 text-xl font-semibold text-cream">{displayName}</h2>
        <p className="text-sm text-muted">{user?.email}</p>
        {premium && (
          <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-sakura bg-sakura/15 px-3 py-1 text-[10px] font-bold tracking-wider text-sakura">
            <Diamond size={12} /> PREMIUM
          </span>
        )}
        <p className="mt-2 text-xs text-faint">Member since {joinedDate}</p>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {[
          { num: streak?.current_streak || 0, label: 'Day streak', color: 'text-sakura' },
          { num: streak?.longest_streak || 0, label: 'Best streak', color: 'text-gold' },
          { num: entryCount, label: 'Memories', color: 'text-sakura' },
          { num: photoCount, label: 'Photos', color: 'text-lavender' },
        ].map((s) => (
          <div key={s.label} className="card flex flex-col items-center px-3 py-4">
            <span className={cn('text-2xl font-extrabold', s.color)}>{s.num}</span>
            <span className="mt-0.5 text-xs text-muted">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Premium upsell */}
      {!premium && (
        <div className="card mb-5 border-sakura/20 p-5 shadow-glow sm:p-6">
          <div className="flex items-center gap-2.5">
            <Diamond size={22} className="text-gold" />
            <h3 className="text-base font-semibold text-cream">Go Premium</h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Unlimited memories, all journal types, time capsules, and priority support.
          </p>
          <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {['Unlimited entries', 'All memory types', 'Time capsules', 'Priority support'].map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-muted">
                <Check size={14} className="shrink-0 text-sakura" /> {f}
              </li>
            ))}
          </ul>
          <Link to="/upgrade" className="btn-primary mt-4 w-full sm:w-auto">
            Upgrade now
          </Link>
        </div>
      )}

      {/* Mood garden */}
      <div className="card mb-5 p-5">
        <div className="mb-2 flex items-center gap-2.5">
          <Flower2 size={20} className="text-sakura" />
          <h3 className="text-sm font-semibold text-cream">Mood garden</h3>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-muted">Each mood you record grows a flower in your garden.</p>
        <div className="flex justify-around">
          {MOOD_FLOWERS.map((m) => (
            <span
              key={m.key}
              className="flex h-12 w-12 items-center justify-center rounded-full border text-xl"
              style={{ borderColor: MoodColors[m.key] + '66', backgroundColor: MoodColors[m.key] + '0f' }}
              title={m.key}
            >
              {m.emoji}
            </span>
          ))}
        </div>
      </div>

      {/* Menu */}
      <div className="card divide-y divide-white/[0.05] px-4">
        {[
          { to: '/memories', icon: BookOpen, label: 'All memories' },
          { to: '/capsules', icon: Lock, label: 'Memory capsules' },
          { to: '/notifications', icon: Bell, label: 'Notifications' },
          { to: '/settings', icon: Settings, label: 'Settings' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className="flex items-center gap-3 py-3.5 transition hover:opacity-80">
              <Icon size={19} className="text-muted" />
              <span className="flex-1 text-sm text-cream">{item.label}</span>
              <ChevronRight size={17} className="text-faint" />
            </Link>
          );
        })}
      </div>

      {/* Tags */}
      <div className="card mt-4 p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <TagIcon size={19} className="text-sakura" />
          <h3 className="text-sm font-semibold text-cream">Tags</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {tags.map((t) => (
            <span key={t.id} className="chip chip-active">
              #{t.name}
              <button onClick={() => removeTag(t.id)} className="ml-0.5 text-muted transition hover:text-cream" aria-label={`Delete tag ${t.name}`}>
                ×
              </button>
            </span>
          ))}
          <div className="flex items-center rounded-full border border-ink-border bg-ink-input px-3">
            <input
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTag()}
              placeholder="+ New tag"
              className="h-8 w-24 bg-transparent text-xs text-cream outline-none placeholder:text-faint"
            />
            {newTag.trim() && (
              <button onClick={addTag} className="text-sakura" aria-label="Add tag">
                <Plus size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* People */}
      <div className="card mt-4 p-5">
        <div className="mb-3 flex items-center gap-2.5">
          <UserRound size={19} className="text-lavender" />
          <h3 className="text-sm font-semibold text-cream">People</h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {people.map((p) => (
            <span key={p.id} className="chip border-lavender/35 bg-lavender/10 text-lavender">
              <UserRound size={11} />
              {p.name}
              <button onClick={() => removePerson(p.id)} className="ml-0.5 text-muted transition hover:text-cream" aria-label={`Delete person ${p.name}`}>
                ×
              </button>
            </span>
          ))}
          <div className="flex items-center rounded-full border border-ink-border bg-ink-input px-3">
            <input
              value={newPerson}
              onChange={(e) => setNewPerson(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addPerson()}
              placeholder="+ Add person"
              className="h-8 w-24 bg-transparent text-xs text-cream outline-none placeholder:text-faint"
            />
            {newPerson.trim() && (
              <button onClick={addPerson} className="text-lavender" aria-label="Add person">
                <Plus size={13} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Sign out */}
      <button
        onClick={async () => {
          await signOut();
          nav('/');
        }}
        className="btn-secondary mt-6 w-full border-[#E88899]/20 text-[#E88899] hover:border-[#E88899]/40 hover:bg-[#E88899]/5"
      >
        <LogOut size={18} /> Sign out
      </button>

      {/* Delete — goes through the secure OTP-verified flow */}
      <button
        onClick={() => nav('/delete-account')}
        className="mt-3 flex w-full items-center justify-center gap-1.5 py-3 text-xs font-medium text-[#E88899]/80 transition hover:text-[#E88899]"
      >
        <Trash2 size={14} /> Delete account
      </button>
      <p className="mb-2 text-center text-[10px] text-faint">
        Requires email verification before deletion.
      </p>

      <p className="mt-2 text-center text-[11px] text-faint">lilidaya v1.0.0</p>
    </div>
  );
}
