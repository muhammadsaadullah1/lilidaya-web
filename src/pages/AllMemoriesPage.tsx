import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/supabase';
import type { JournalEntry } from '../types';
import MemoryCard from '../components/MemoryCard';
import { Spinner } from '../components/Spinner';
import { dateGroupLabel, formatEntryDate } from '../lib/utils';

export default function AllMemoriesPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const albumId = params.get('album');
  const filterDate = params.get('date');

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [albumTitle, setAlbumTitle] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      try {
        if (albumId) {
          const { data: albumData } = await db.getAlbums(user.id);
          const album = (albumData || []).find((a: any) => a.id === albumId);
          setAlbumTitle(album?.name || null);
          const { data } = await db.getAlbumEntries(albumId);
          const mapped = ((data || []) as any[]).map((row) => row.journal_entries).filter(Boolean);
          setEntries(mapped as JournalEntry[]);
        } else {
          const { data } = await db.getJournalEntries(user.id);
          let all = (data || []) as JournalEntry[];
          if (filterDate) all = all.filter((e) => e.entry_date === filterDate);
          setEntries(all);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, albumId, filterDate]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (e) =>
        e.title?.toLowerCase().includes(q) ||
        e.content?.toLowerCase().includes(q) ||
        e.location_name?.toLowerCase().includes(q),
    );
  }, [entries, search]);

  const groups = useMemo(() => {
    const out: { date: string; label: string; items: JournalEntry[] }[] = [];
    const seen = new Set<string>();
    for (const e of filtered) {
      if (seen.has(e.entry_date)) continue;
      seen.add(e.entry_date);
      out.push({
        date: e.entry_date,
        label: dateGroupLabel(e.entry_date),
        items: filtered.filter((x) => x.entry_date === e.entry_date),
      });
    }
    return out;
  }, [filtered]);

  const title = albumTitle || (filterDate ? formatEntryDate(filterDate) : 'All memories');

  return (
    <div className="animate-fadeUp">
      <div className="mb-5 flex items-center gap-3">
        <button onClick={() => nav(-1)} className="icon-btn -ml-2" aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1 className="min-w-0 truncate text-2xl font-bold text-cream sm:text-3xl">{title}</h1>
      </div>

      <div className="relative mb-6">
        <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search memories…"
          className="input pl-11 pr-10"
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-faint hover:text-cream">
            <X size={16} />
          </button>
        )}
      </div>

      {loading ? (
        <Spinner label="Loading memories…" />
      ) : groups.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <span className="text-4xl">🔍</span>
          <p className="font-semibold text-cream">No memories found</p>
          <p className="text-sm text-muted">
            {search ? 'Try a different search term.' : 'Start writing to see your memories here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-7">
          {groups.map((group) => (
            <section key={group.date}>
              <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">{group.label}</h2>
              <div className="space-y-2.5">
                {group.items.map((entry) => (
                  <MemoryCard key={entry.id} entry={entry} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
