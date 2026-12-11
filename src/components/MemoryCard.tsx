import { Link } from 'react-router-dom';
import { Heart, Play } from 'lucide-react';
import type { JournalEntry } from '../types';
import { MOODS, MEMORY_TYPES, MemoryTypeColors, MoodColors } from '../types';
import { iconFor } from './icons';
import { cn, shortDate, formatDuration } from '../lib/utils';

const LEGACY_TYPE_MAP: Record<string, string> = {
  text: 'diary',
  image: 'photo_story',
  video: 'photo_story',
  voice: 'voice_journal',
};

export function resolveTypeInfo(raw?: string) {
  const key = LEGACY_TYPE_MAP[raw || ''] || raw;
  return MEMORY_TYPES.find((t) => t.key === key) || null;
}

function coverFor(entry: JournalEntry): string | undefined {
  const blockImg = entry.memory_blocks?.find((b) => b.block_type === 'image' && b.media_url)?.media_url;
  const mediaImg = entry.journal_media?.find((m) => m.media_type === 'image')?.media_url;
  return entry.thumbnail_url || blockImg || mediaImg || entry.media_url || undefined;
}

export default function MemoryCard({
  entry,
  variant = 'list',
  size = 'normal',
}: {
  entry: JournalEntry;
  variant?: 'list' | 'grid';
  size?: 'small' | 'normal' | 'large';
}) {
  const typeInfo = resolveTypeInfo(entry.type);
  const typeColor = typeInfo ? MemoryTypeColors[typeInfo.key] : '#EC8FA3';
  const TypeIcon = iconFor(typeInfo?.icon);
  const moodInfo = MOODS.find((m) => m.key === entry.mood);
  const cover = coverFor(entry);

  if (variant === 'grid') {
    return (
      <Link
        to={`/memory/${entry.id}`}
        className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.06] bg-ink-card shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.12]"
      >
        {cover ? (
          <div className="relative h-36 overflow-hidden sm:h-40">
            <img
              src={cover}
              alt={entry.title || 'Memory'}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F0D14]/85 via-[#0F0D14]/10 to-transparent" />
            {moodInfo && <span className="absolute right-3 top-2.5 text-lg drop-shadow">{moodInfo.emoji}</span>}
            {entry.is_favorite && (
              <span className="absolute left-3 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#0F0D14]/60 backdrop-blur">
                <Heart size={13} className="fill-sakura text-sakura" />
              </span>
            )}
            <div className="absolute inset-x-3 bottom-2.5">
              <p className="line-clamp-2 text-sm font-bold leading-snug text-white drop-shadow">
                {entry.title || 'Untitled memory'}
              </p>
              <p className="mt-0.5 text-[11px] text-white/70">{shortDate(entry.entry_date)}</p>
            </div>
          </div>
        ) : (
          <div className="relative flex h-36 items-center gap-3 px-4 sm:h-40" style={{ backgroundColor: typeColor + '14' }}>
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
              style={{ backgroundColor: typeColor + '1f' }}
            >
              <TypeIcon size={20} style={{ color: typeColor }} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-semibold text-cream">{entry.title || 'Untitled memory'}</p>
              <p className="mt-1 text-[11px] text-faint">{shortDate(entry.entry_date)}</p>
            </div>
            {moodInfo && <span className="text-xl">{moodInfo.emoji}</span>}
          </div>
        )}
        <div className="flex flex-1 flex-col p-3.5">
          <p className="mb-3 line-clamp-2 min-h-[38px] text-xs leading-[19px] text-muted">
            {entry.content || typeInfo?.description || 'A memory'}
          </p>
          <div className="mt-auto flex items-center justify-between gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold"
              style={{ backgroundColor: typeColor + '16', color: typeColor }}
            >
              <TypeIcon size={10} />
              {typeInfo?.label || entry.type}
            </span>
            {entry.is_favorite && !cover && <Heart size={13} className="fill-sakura text-sakura" />}
            {entry.mood && MoodColors[entry.mood] && (
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: MoodColors[entry.mood] }} />
            )}
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/memory/${entry.id}`}
      className="group flex overflow-hidden rounded-3xl border border-white/[0.06] bg-ink-card shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.12]"
      style={{ minHeight: size === 'small' ? 96 : size === 'large' ? 180 : 132 }}
    >
      {cover && (
        <div className={cn('relative shrink-0 overflow-hidden', size === 'small' ? 'w-24' : 'w-32')}>
          <img
            src={cover}
            alt={entry.title || 'Memory'}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-black/10" />
          {moodInfo && <span className="absolute right-1.5 top-1.5 text-base">{moodInfo.emoji}</span>}
        </div>
      )}
      <div className="relative flex min-w-0 flex-1 flex-col justify-center p-4">
        {entry.mood && MoodColors[entry.mood] && (
          <span
            className="absolute bottom-3 left-0 top-3 w-[3px] rounded-full"
            style={{ backgroundColor: MoodColors[entry.mood] }}
          />
        )}
        <p className={cn('ml-2 line-clamp-2 font-semibold leading-snug text-cream', size === 'small' ? 'text-sm' : 'text-[15px]')}>
          {entry.title || 'Untitled memory'}
        </p>
        {size !== 'small' && entry.content && (
          <p className="ml-2 mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{entry.content}</p>
        )}
        <div className="ml-2 mt-auto flex items-center justify-between gap-3 pt-2">
          <span className="text-[11px] text-faint">{shortDate(entry.entry_date)}</span>
          <span className="flex items-center gap-2">
            {entry.duration ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-muted">
                <Play size={10} /> {formatDuration(entry.duration)}
              </span>
            ) : null}
            {entry.is_favorite && <Heart size={13} className="fill-sakura text-sakura" />}
          </span>
        </div>
      </div>
    </Link>
  );
}
