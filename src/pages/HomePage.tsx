import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Flame,
  Layers,
  MapPin,
  PenLine,
  Plus,
  RefreshCw,
  Sparkles,
  PlusCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/supabase';
import type { Album, JournalEntry, Streak } from '../types';
import MemoryCard from '../components/MemoryCard';
import SectionTitle from '../components/SectionTitle';
import Modal from '../components/Modal';
import { Spinner } from '../components/Spinner';
import { greeting, shortDate } from '../lib/utils';
import { useToast } from '../context/ToastContext';

const ISLAND_ICONS: Record<string, string> = {
  Travel: 'map',
  Food: 'heart',
  Nature: 'sun',
  Dreams: 'moon',
  Photography: 'camera',
};

export default function HomePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();

  const [recent, setRecent] = useState<JournalEntry[]>([]);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [onThisDay, setOnThisDay] = useState<JournalEntry[]>([]);
  const [randomMem, setRandomMem] = useState<JournalEntry | null>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [albumModal, setAlbumModal] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [creatingAlbum, setCreatingAlbum] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const now = new Date();
      const [recRes, streakRes, todayRes, randRes, albumRes] = await Promise.all([
        db.getRecentMemories(user.id, 4),
        db.getStreak(user.id),
        db.getMemoriesOnThisDay(user.id, now.getMonth() + 1, now.getDate()),
        db.getRandomMemory(user.id),
        db.getAlbums(user.id),
      ]);
      setRecent((recRes.data || []) as JournalEntry[]);
      setStreak((streakRes.data || null) as Streak | null);
      setOnThisDay((todayRes.data || []) as JournalEntry[]);
      const rand = randRes.data;
      setRandomMem(
        rand ? ((Array.isArray(rand) ? rand[0] : rand) as JournalEntry) : null,
      );
      setAlbums((albumRes.data || []) as Album[]);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    load();
  }, [load]);

  const createAlbum = async () => {
    const name = newAlbumName.trim();
    if (!user || !name) return;
    setCreatingAlbum(true);
    try {
      const { data, error } = await db.createAlbum(user.id, { name });
      if (error) throw error;
      if (data) {
        setAlbums((prev) => [...prev, data as Album]);
        setNewAlbumName('');
        setAlbumModal(false);
        toast('Memory island created', 'success');
      }
    } catch {
      toast('Could not create album.', 'error');
    } finally {
      setCreatingAlbum(false);
    }
  };

  if (loading) return <Spinner label="Gathering your memories…" />;

  const g = greeting();
  const name = user?.email?.split('@')[0] || 'friend';

  return (
    <div className="animate-fadeUp">
      {/* Greeting */}
      <div className="mb-6">
        <h1 className="text-[26px] font-bold leading-tight text-cream sm:text-3xl">
          {g.text},{' '}
          <span className="font-serif italic text-sakura">{name}</span> {g.emoji}
        </h1>
        <p className="mt-1 text-sm text-muted">What's on your mind today?</p>
      </div>

      {/* Streak + quick write */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4">
        <div className="card flex flex-col items-center justify-center px-4 py-5">
          <div className="flex items-center gap-1.5 text-sakura">
            <Flame size={16} />
            <span className="text-[34px] font-extrabold leading-none">{streak?.current_streak || 0}</span>
          </div>
          <p className="mt-1.5 text-xs text-muted">Day streak</p>
          {streak && streak.longest_streak > 0 && (
            <p className="mt-0.5 text-[10px] text-faint">Best: {streak.longest_streak} days</p>
          )}
        </div>
        <button
          onClick={() => nav('/write')}
          className="flex flex-col items-center justify-center gap-1.5 rounded-3xl border border-sakura/25 bg-sakura/[0.08] px-4 py-5 text-sakura transition hover:bg-sakura/[0.14] active:scale-[0.99]"
        >
          <PlusCircle size={28} />
          <span className="text-sm font-semibold">Write a memory</span>
          <span className="hidden text-[11px] text-sakura/60 sm:block">Your day deserves a page</span>
        </button>
      </div>

      {/* Recent memories */}
      <section className="mb-10">
        <SectionTitle
          title="Recent memories"
          action={
            <Link to="/memories" className="flex items-center gap-1 text-sm font-semibold text-sakura hover:text-sakura-light">
              View all <ArrowRight size={14} />
            </Link>
          }
        />
        {recent.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <span className="text-4xl">📖</span>
            <p className="text-base font-semibold text-cream">Your journal begins here</p>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              Tap “Write a memory” to create your first entry and watch your story unfold.
            </p>
            <Link to="/write" className="btn-primary mt-2 h-11 px-5 text-sm">
              <PenLine size={16} /> Start writing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {recent.map((entry) => (
              <MemoryCard key={entry.id} entry={entry} variant="grid" />
            ))}
          </div>
        )}
      </section>

      {/* On This Day */}
      {onThisDay.length > 0 && (
        <section className="mb-10">
          <SectionTitle title="On this day" subtitle="Memories from past years" />
          <div className="space-y-2.5">
            {onThisDay.slice(0, 3).map((entry) => (
              <MemoryCard key={entry.id} entry={entry} size="small" />
            ))}
          </div>
        </section>
      )}

      {/* Memory Islands */}
      <section className="mb-10">
        <SectionTitle title="Memory islands" subtitle="Collections of your stories" />
        <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
          {albums.map((island) => {
            const icon = ISLAND_ICONS[island.name];
            const Icon = icon === 'map' ? MapPin : icon === 'moon' ? Sparkles : Layers;
            return (
              <Link
                key={island.id}
                to={`/memories?album=${island.id}`}
                className="card flex h-28 w-28 shrink-0 flex-col items-center justify-center gap-2 transition hover:-translate-y-0.5 hover:border-white/[0.12] sm:h-32 sm:w-32"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sakura/12 text-sakura">
                  <Icon size={20} />
                </span>
                <span className="max-w-[90px] truncate px-2 text-sm font-semibold text-cream">{island.name}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setAlbumModal(true)}
            className="flex h-28 w-28 shrink-0 flex-col items-center justify-center gap-2 rounded-3xl border border-dashed border-ink-border bg-white/[0.02] text-muted transition hover:border-sakura/40 hover:text-sakura sm:h-32 sm:w-32"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sakura/10 text-sakura">
              <Plus size={22} />
            </span>
            <span className="text-sm font-semibold">New island</span>
          </button>
        </div>
      </section>

      {/* Random memory */}
      {randomMem && (
        <section className="mb-10">
          <SectionTitle title="Random memory" subtitle="Rediscover a moment" />
          <MemoryCard entry={randomMem} size="large" />
        </section>
      )}

      {/* Weekly reflection */}
      <section className="card flex items-start gap-3.5 p-5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sakura/12 text-sakura">
          <Sparkles size={20} />
        </span>
        <div>
          <p className="text-sm font-semibold text-cream">Weekly reflection</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            You've written <span className="font-semibold text-sakura">{streak?.total_entries || 0}</span>{' '}
            {streak?.total_entries === 1 ? 'memory' : 'memories'}. Each one is a treasure in your story.
          </p>
        </div>
        <button onClick={() => { setRefreshing(true); load(); }} className="icon-btn ml-auto shrink-0" title="Refresh">
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
        </button>
      </section>

      {/* New island modal */}
      <Modal
        open={albumModal}
        onClose={() => setAlbumModal(false)}
        title="New memory island"
        subtitle="A collection for your memories — travel, food, dreams, anything."
      >
        <div className="relative mb-4">
          <Layers size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={newAlbumName}
            onChange={(e) => setNewAlbumName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && createAlbum()}
            placeholder="Island name"
            autoFocus
            className="input pl-11"
          />
        </div>
        <button
          onClick={createAlbum}
          disabled={!newAlbumName.trim() || creatingAlbum}
          className="btn-primary w-full"
        >
          {creatingAlbum ? 'Creating…' : 'Create island'}
        </button>
      </Modal>
    </div>
  );
}
