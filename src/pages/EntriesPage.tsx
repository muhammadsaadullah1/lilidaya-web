import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  List,
  Map as MapIcon,
  Search,
  X,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/supabase';
import type { JournalEntry } from '../types';
import { MOODS, MoodColors } from '../types';
import MemoryCard from '../components/MemoryCard';
import MapView from '../components/MapView';
import { Spinner } from '../components/Spinner';
import { dateGroupLabel, cn, localDateStr } from '../lib/utils';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function EntriesPage() {
  const { user } = useAuth();
  const nav = useNavigate();

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'list' | 'map' | 'calendar'>('list');
  const [calMonth, setCalMonth] = useState(() => new Date());
  const [selectedDay, setSelectedDay] = useState<string>(localDateStr());

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data } = await db.getJournalEntries(user.id);
        setEntries((data || []) as JournalEntry[]);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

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

  const located = useMemo(
    () => filtered.filter((e) => typeof e.location_lat === 'number' && typeof e.location_lng === 'number'),
    [filtered],
  );

  const byDate = useMemo(() => {
    const map = new Map<string, JournalEntry[]>();
    for (const e of filtered) {
      const arr = map.get(e.entry_date) || [];
      arr.push(e);
      map.set(e.entry_date, arr);
    }
    return map;
  }, [filtered]);

  const cal = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const first = new Date(year, month, 1);
    const offset = first.getDay();
    const days = new Date(year, month + 1, 0).getDate();
    const cells: (string | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= days; d += 1) {
      cells.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return { year, month, cells };
  }, [calMonth]);

  const selectedEntries = selectedDay ? byDate.get(selectedDay) || [] : [];
  const today = localDateStr();

  if (loading) return <Spinner label="Loading your journey…" />;

  return (
    <div className="animate-fadeUp">
      <div className="mb-5">
        <h1 className="page-title">Entries</h1>
        <p className="mt-1 text-sm text-muted">Your journey through time and place</p>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search memories…"
          className="input pl-11 pr-10"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-faint hover:text-cream"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* View toggle */}
      <div className="mb-6 flex rounded-2xl border border-white/[0.06] bg-ink-card p-1">
        {(['list', 'map', 'calendar'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setView(m)}
            className={cn(
              'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition sm:gap-2 sm:text-sm',
              view === m ? 'bg-sakura/12 text-sakura' : 'text-muted hover:text-cream',
            )}
          >
            {m === 'list' ? <List size={15} /> : m === 'map' ? <MapIcon size={15} /> : <CalendarDays size={15} />}
            {m === 'list' ? 'Timeline' : m === 'map' ? 'Map' : 'Calendar'}
          </button>
        ))}
      </div>

      {view === 'map' ? (
        <div className="relative z-0 overflow-hidden rounded-3xl border border-white/[0.06]">
          {located.length > 0 ? (
            <MapView
              className="h-[62vh] min-h-[420px] w-full"
              points={located.map((e) => ({
                id: e.id,
                lat: e.location_lat!,
                lng: e.location_lng!,
                title: e.title || 'Untitled memory',
                description: e.location_name || undefined,
              }))}
              onOpen={(id) => nav(`/memory/${id}`)}
              fit
            />
          ) : (
            <div className="flex h-[420px] flex-col items-center justify-center gap-3 bg-ink-card px-6 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-input text-muted">
                <MapPin size={26} />
              </span>
              <p className="font-semibold text-cream">No memories with locations yet</p>
              <p className="max-w-xs text-sm leading-relaxed text-muted">
                Add a location when you write a memory to see it here on the map.
              </p>
            </div>
          )}
        </div>
      ) : view === 'calendar' ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_1fr] lg:items-start">
          {/* Month grid */}
          <div className="card p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-cream">
                {calMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCalMonth(new Date(cal.year, cal.month - 1, 1))}
                  className="icon-btn h-8 w-8"
                  aria-label="Previous month"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => {
                    setCalMonth(new Date());
                    setSelectedDay(today);
                  }}
                  className="rounded-full px-2.5 py-1 text-[10px] font-semibold text-sakura transition hover:bg-sakura/10"
                >
                  Today
                </button>
                <button
                  onClick={() => setCalMonth(new Date(cal.year, cal.month + 1, 1))}
                  className="icon-btn h-8 w-8"
                  aria-label="Next month"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="mb-1.5 grid grid-cols-7">
              {WEEKDAYS.map((d, i) => (
                <span key={i} className="py-1 text-center text-[10px] font-bold text-faint">
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cal.cells.map((date, i) => {
                if (!date) return <span key={`empty-${i}`} />;
                const dayEntries = byDate.get(date) || [];
                const day = Number(date.slice(-2));
                const isToday = date === today;
                const isSelected = date === selectedDay;
                const mood = dayEntries[0]?.mood;
                const dotColor = mood ? MoodColors[mood] : '#EC8FA3';
                return (
                  <button
                    key={date}
                    onClick={() => setSelectedDay(date)}
                    className={cn(
                      'relative flex aspect-square items-center justify-center rounded-xl text-xs font-medium transition',
                      isSelected
                        ? 'bg-sakura text-ink'
                        : isToday
                          ? 'bg-sakura/10 text-sakura ring-1 ring-inset ring-sakura/40'
                          : 'text-muted hover:bg-white/[0.05] hover:text-cream',
                    )}
                  >
                    {day}
                    {dayEntries.length > 0 && (
                      <span
                        className="absolute bottom-1 h-1 w-1 rounded-full"
                        style={{ backgroundColor: isSelected ? '#100E15' : dotColor }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-white/[0.06] pt-3 text-[10px] text-faint">
              {MOODS.map((m) => (
                <span key={m.key} className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: m.color }} /> {m.label}
                </span>
              ))}
            </div>
          </div>

          {/* Selected day */}
          <div>
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">
              {new Date(selectedDay + 'T00:00:00').toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
              {selectedEntries.length > 0 && ` · ${selectedEntries.length} ${selectedEntries.length === 1 ? 'memory' : 'memories'}`}
            </p>
            {selectedEntries.length > 0 ? (
              <div className="space-y-2.5">
                {selectedEntries.map((entry) => (
                  <MemoryCard key={entry.id} entry={entry} />
                ))}
              </div>
            ) : (
              <div className="card flex flex-col items-center gap-2 px-6 py-12 text-center">
                <span className="text-3xl">🌙</span>
                <p className="text-sm font-semibold text-cream">No memories on this day</p>
                <p className="text-xs text-muted">Pick another day, or write something for this date.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-7">
          {groups.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-20 text-center">
              <span className="text-4xl">📖</span>
              <p className="font-semibold text-cream">No memories yet</p>
              <p className="text-sm text-muted">
                {search ? 'Try a different search term.' : 'Write your first memory to see it here.'}
              </p>
            </div>
          )}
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
