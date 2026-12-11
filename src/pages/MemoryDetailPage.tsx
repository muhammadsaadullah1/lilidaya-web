import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  Heart,
  Layers,
  Lock,
  Loader2,
  MapPin,
  Music,
  Plus,
  Trash2,
  UserRound,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/supabase';
import type { Album, JournalEntry, MemoryBlock } from '../types';
import { MOODS, MoodColors } from '../types';
import { resolveTypeInfo } from '../components/MemoryCard';
import { iconFor } from '../components/icons';
import AudioPlayer from '../components/AudioPlayer';
import Modal, { ConfirmDialog } from '../components/Modal';
import { Spinner } from '../components/Spinner';
import { useToast } from '../context/ToastContext';
import { cn, formatEntryDate, localDateStr } from '../lib/utils';

export default function MemoryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();

  const [entry, setEntry] = useState<JournalEntry | null>(null);
  const [loading, setLoading] = useState(true);

  const [albums, setAlbums] = useState<Album[]>([]);
  const [albumModal, setAlbumModal] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [busy, setBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [capsuleOpen, setCapsuleOpen] = useState(false);
  const [capsuleDate, setCapsuleDate] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    return localDateStr(d);
  });

  const load = useCallback(async () => {
    if (!id) return;
    const { data } = await db.getJournalEntryById(id);
    if (data) setEntry(data as JournalEntry);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    load();
    if (user) {
      db.getAlbums(user.id)
        .then(({ data }) => setAlbums((data || []) as Album[]))
        .catch(() => {});
    }
  }, [load, user]);

  const moodInfo = useMemo(
    () => (entry?.mood ? MOODS.find((m) => m.key === entry.mood) : undefined),
    [entry],
  );

  if (loading) return <Spinner label="Opening this memory…" />;
  if (!entry) {
    return (
      <div className="flex flex-col items-center gap-4 py-20 text-center">
        <span className="text-4xl">🌫️</span>
        <p className="text-muted">Memory not found.</p>
        <Link to="/home" className="btn-secondary h-11 px-5 text-sm">
          Back home
        </Link>
      </div>
    );
  }

  const typeInfo = resolveTypeInfo(entry.type);
  const TypeIcon = iconFor(typeInfo?.icon);
  const blocks: MemoryBlock[] = [...(entry.memory_blocks || [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  );
  const media = [...(entry.journal_media || [])].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  );
  const coverImg =
    blocks.find((b) => b.block_type === 'image' && b.media_url)?.media_url ||
    media.find((m) => m.media_type === 'image')?.media_url ||
    null;
  const otherBlocks = blocks.filter((b) => !(b.block_type === 'image' && b.media_url === coverImg));
  const otherMedia = media.filter((m) => !(m.media_type === 'image' && m.media_url === coverImg));
  const moodColor = entry.mood ? MoodColors[entry.mood] : undefined;
  const minCapsuleDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return localDateStr(d);
  })();

  const toggleFavorite = async () => {
    const next = !entry.is_favorite;
    setEntry({ ...entry, is_favorite: next });
    await db.toggleFavorite(entry.id, next);
  };

  const deleteEntry = async () => {
    setBusy(true);
    try {
      await db.deleteJournalEntry(entry.id);
      toast('Memory deleted', 'success');
      nav('/entries', { replace: true });
    } catch {
      toast('Could not delete this memory.', 'error');
      setBusy(false);
    }
  };

  const addToAlbum = async (albumId: string) => {
    setBusy(true);
    try {
      await db.addToAlbum(albumId, entry.id);
      setAlbumModal(false);
      toast('Added to album', 'success');
    } catch {
      toast('Could not add to album.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const createAlbum = async () => {
    const name = newAlbumName.trim();
    if (!user || !name) return;
    setBusy(true);
    try {
      const { data } = await db.createAlbum(user.id, { name });
      if (data) {
        setAlbums((prev) => [...prev, data as Album]);
        setNewAlbumName('');
        await db.addToAlbum((data as Album).id, entry.id);
        setAlbumModal(false);
        toast('Added to new album', 'success');
      }
    } catch {
      toast('Could not create album.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const lockCapsule = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await db.createCapsule(user.id, entry.id, capsuleDate);
      const iso = new Date(capsuleDate + 'T09:00:00').toISOString();
      await db.updateJournalEntry(entry.id, { capsule_open_date: iso });
      setEntry({ ...entry, capsule_open_date: iso });
      setCapsuleOpen(false);
      toast('Time capsule sealed 🔒', 'success');
    } catch {
      toast('Could not lock capsule.', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl animate-fadeUp">
      {/* Cover */}
      {coverImg ? (
        <div className="relative -mx-4 -mt-5 sm:-mx-6 lg:-mx-10">
          <div className="relative h-64 w-full overflow-hidden sm:h-80 lg:rounded-b-3xl">
            <img src={coverImg} alt={entry.title || 'Memory cover'} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-black/30" />
            <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
              <button onClick={() => nav(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/60 text-cream backdrop-blur transition hover:bg-ink/80" aria-label="Back">
                <ArrowLeft size={19} />
              </button>
              <div className="flex items-center gap-2">
                <button onClick={() => setAlbumModal(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/60 text-cream backdrop-blur transition hover:bg-ink/80" title="Add to album">
                  <Layers size={17} />
                </button>
                <button onClick={toggleFavorite} className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/60 text-cream backdrop-blur transition hover:bg-ink/80" title="Favorite">
                  <Heart size={17} className={entry.is_favorite ? 'fill-sakura text-sakura' : ''} />
                </button>
                <button onClick={() => setDeleteOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/60 text-[#E88899] backdrop-blur transition hover:bg-ink/80" title="Delete">
                  <Trash2 size={17} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6 flex items-center justify-between">
          <button onClick={() => nav(-1)} className="icon-btn -ml-2" aria-label="Back">
            <ArrowLeft size={20} />
          </button>
          <div className="flex items-center gap-1.5">
            <button onClick={() => setAlbumModal(true)} className="icon-btn" title="Add to album">
              <Layers size={18} />
            </button>
            <button onClick={toggleFavorite} className="icon-btn" title="Favorite">
              <Heart size={18} className={entry.is_favorite ? 'fill-sakura text-sakura' : ''} />
            </button>
            <button onClick={() => setDeleteOpen(true)} className="icon-btn text-[#E88899]" title="Delete">
              <Trash2 size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Meta */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {formatEntryDate(entry.entry_date)}
        </p>
        <div className="flex items-center gap-2">
          {typeInfo && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold"
              style={{ backgroundColor: typeInfo.color + '16', color: typeInfo.color }}
            >
              <TypeIcon size={11} /> {typeInfo.label}
            </span>
          )}
          {moodInfo && moodColor && (
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold"
              style={{ backgroundColor: moodColor + '18', borderColor: moodColor + '40', color: moodColor }}
            >
              {moodInfo.emoji} {moodInfo.label}
            </span>
          )}
        </div>
      </div>

      {/* Title */}
      {entry.title && (
        <h1 className="mt-3 font-serif text-3xl italic leading-tight text-cream sm:text-4xl">{entry.title}</h1>
      )}

      {/* Location / music meta */}
      {(entry.location_name || entry.weather || entry.music_title) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
          {entry.location_name && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={13} /> {entry.location_name}
            </span>
          )}
          {entry.weather && <span>☁️ {entry.weather}</span>}
          {entry.music_title && (
            <span className="inline-flex items-center gap-1.5">
              <Music size={13} /> {entry.music_title}
            </span>
          )}
        </div>
      )}

      {/* Media blocks */}
      {blocks.length > 0 ? (
        <div className="mt-6 space-y-3">
          {otherBlocks.map((block) => (
            <div key={block.id} className="overflow-hidden rounded-3xl border border-white/[0.06] bg-ink-card">
              {block.block_type === 'text' && block.content && (
                <p className="whitespace-pre-wrap p-5 text-[15px] leading-8 text-cream">{block.content}</p>
              )}
              {block.block_type === 'image' && block.media_url && (
                <img src={block.media_url} alt="Memory" className="max-h-[480px] w-full object-cover" loading="lazy" />
              )}
              {block.block_type === 'video' && block.media_url && (
                <video src={block.media_url} controls className="max-h-[480px] w-full bg-black" />
              )}
              {block.block_type === 'audio' && block.media_url && (
                <div className="p-3">
                  <AudioPlayer src={block.media_url} duration={block.duration} />
                </div>
              )}
              {block.block_type === 'quote' && block.content && (
                <div className="flex gap-2 p-6">
                  <span className="font-serif text-5xl leading-none text-sakura">“</span>
                  <p className="flex-1 text-lg italic leading-relaxed text-muted">{block.content}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        otherMedia.length > 0 && (
          <div className="mt-6 space-y-3">
            {otherMedia.map((m) => (
              <div key={m.id} className="overflow-hidden rounded-3xl border border-white/[0.06] bg-ink-card">
                {m.media_type === 'image' && <img src={m.media_url} alt="Memory" className="max-h-[480px] w-full object-cover" />}
                {m.media_type === 'video' && <video src={m.media_url} controls className="max-h-[480px] w-full bg-black" />}
                {m.media_type === 'audio' && (
                  <div className="p-3">
                    <AudioPlayer src={m.media_url} duration={m.duration} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* Content */}
      {entry.content && (
        <p className="mt-6 whitespace-pre-wrap text-[15px] leading-8 text-cream/90">{entry.content}</p>
      )}

      {/* Tags & people */}
      {(entry.tags?.length || entry.people?.length) ? (
        <div className="mt-6 flex flex-wrap gap-2">
          {entry.tags?.map((tag) => (
            <span key={tag.id || tag.name} className="chip chip-active">
              #{tag.name}
            </span>
          ))}
          {entry.people?.map((p) => (
            <span key={p.id || p.name} className="chip border-lavender/35 bg-lavender/10 text-lavender">
              <UserRound size={11} /> {p.name}
            </span>
          ))}
        </div>
      ) : null}

      {/* Capsule */}
      <div className="mt-8">
        {entry.capsule_open_date ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold">
            <Clock3 size={14} />
            Time capsule · opens{' '}
            {new Date(entry.capsule_open_date).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </div>
        ) : (
          <button
            onClick={() => setCapsuleOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-ink-border bg-ink-card px-4 py-2 text-xs font-semibold text-muted transition hover:border-gold/40 hover:text-gold"
          >
            <Lock size={14} /> Lock as time capsule
          </button>
        )}
      </div>

      {/* ── Modals ─────────────────────────────── */}
      <Modal
        open={albumModal}
        onClose={() => setAlbumModal(false)}
        title="Add to album"
        subtitle="Collect this memory inside a memory island."
      >
        <div className="max-h-64 space-y-1 overflow-y-auto">
          {albums.length === 0 && <p className="py-4 text-sm text-muted">No albums yet — create your first below.</p>}
          {albums.map((a) => (
            <button
              key={a.id}
              onClick={() => addToAlbum(a.id)}
              disabled={busy}
              className="flex w-full items-center gap-3 rounded-2xl px-2 py-2.5 text-left transition hover:bg-white/[0.04]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sakura/12 text-sakura">
                <Layers size={16} />
              </span>
              <span className="flex-1 truncate text-sm font-medium text-cream">{a.name}</span>
              <Plus size={17} className="text-sakura" />
            </button>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-ink-border bg-ink-input pl-4 pr-2">
          <input
            value={newAlbumName}
            onChange={(e) => setNewAlbumName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && createAlbum()}
            placeholder="New album name"
            className="h-11 flex-1 bg-transparent text-sm text-cream outline-none placeholder:text-faint"
          />
          <button
            onClick={createAlbum}
            disabled={!newAlbumName.trim() || busy}
            className="flex h-8 w-8 items-center justify-center rounded-full text-sakura disabled:opacity-40"
          >
            <Check size={18} />
          </button>
        </div>
      </Modal>

      <Modal
        open={capsuleOpen}
        onClose={() => setCapsuleOpen(false)}
        title="Lock as time capsule"
        subtitle="This memory stays sealed until the date you choose."
      >
        <div className="flex items-center gap-3 rounded-2xl border border-ink-border bg-ink-input px-4 py-3">
          <CalendarDays size={17} className="text-gold" />
          <label className="text-sm text-muted">Opens on</label>
          <input
            type="date"
            value={capsuleDate}
            min={minCapsuleDate}
            onChange={(e) => e.target.value && setCapsuleDate(e.target.value)}
            className="ml-auto rounded-xl border border-ink-border bg-ink-card px-3 py-2 text-sm text-cream outline-none [color-scheme:dark]"
          />
        </div>
        <button onClick={lockCapsule} disabled={busy} className="btn-primary mt-4 w-full">
          {busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
          Lock it
        </button>
      </Modal>

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={deleteEntry}
        title="Delete this memory?"
        message="This will permanently delete this journal entry and its media. This action cannot be undone."
        confirmLabel="Delete memory"
        danger
        busy={busy}
      />
    </div>
  );
}
