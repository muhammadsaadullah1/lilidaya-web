import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  LocateFixed,
  Mail,
  Navigation,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/supabase';
import MapView from '../components/MapView';
import { Spinner } from '../components/Spinner';
import { formatEntryDate, shortDate } from '../lib/utils';

const PAGE_SIZE = 5;

interface NearMemory {
  id: string;
  title?: string;
  entry_date: string;
  location_name?: string;
  location_lat?: number;
  location_lng?: number;
  mood?: string;
  type?: string;
  thumbnail_url?: string;
  distance_km: number;
  total: number;
}

const CHALLENGES = [
  { title: '7-Day Gratitude', desc: 'Write one thing you are grateful for every day for a week.', icon: Heart },
  { title: 'Photo a Day', desc: 'Capture one photo each day and write about what it means.', icon: Camera },
  { title: 'Memory Letters', desc: 'Write a letter to someone you cherish each day.', icon: Mail },
];

export default function DiscoverPage() {
  const { user } = useAuth();
  const nav = useNavigate();

  const [myLoc, setMyLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [locDenied, setLocDenied] = useState(false);
  const [locating, setLocating] = useState(true);
  const [near, setNear] = useState<NearMemory[]>([]);
  const [nearTotal, setNearTotal] = useState(0);
  const [nearPage, setNearPage] = useState(0);
  const [nearLoading, setNearLoading] = useState(false);
  const [recenterSignal, setRecenterSignal] = useState(0);

  const loadNearest = useCallback(async (lat: number, lng: number, page: number) => {
    setNearLoading(true);
    try {
      const { data } = await db.getNearestMemories(lat, lng, page, PAGE_SIZE);
      const rows = (data || []) as NearMemory[];
      setNear(rows);
      if (rows.length > 0) setNearTotal(rows[0].total || 0);
      else if (page === 0) setNearTotal(0);
    } catch (e) {
      console.error(e);
    } finally {
      setNearLoading(false);
    }
  }, []);

  const ensureLocation = useCallback(async () => {
    if (!('geolocation' in navigator)) {
      setLocDenied(true);
      setLocating(false);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setMyLoc(loc);
        setLocDenied(false);
        setLocating(false);
        setNearPage(0);
        await loadNearest(loc.lat, loc.lng, 0);
      },
      () => {
        setLocDenied(true);
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 120000 },
    );
  }, [loadNearest]);

  useEffect(() => {
    if (user) ensureLocation();
  }, [user, ensureLocation]);

  const goToPage = (page: number) => {
    if (!myLoc || page < 0) return;
    setNearPage(page);
    loadNearest(myLoc.lat, myLoc.lng, page);
  };

  const pageCount = Math.max(1, Math.ceil(nearTotal / PAGE_SIZE));

  const mapPoints = [
    ...(myLoc ? [{ id: 'me-you', lat: myLoc.lat, lng: myLoc.lng, title: 'You are here', color: '#EC8FA3' }] : []),
    ...near
      .filter((m) => m.location_lat != null && m.location_lng != null)
      .map((m) => ({
        id: m.id,
        lat: m.location_lat!,
        lng: m.location_lng!,
        title: m.title || 'Untitled memory',
        description: m.distance_km != null ? `${m.distance_km < 1 ? '<1' : Math.round(m.distance_km)} km away` : undefined,
        color: '#C4B5E0',
      })),
  ];

  return (
    <div className="animate-fadeUp">
      <div className="mb-5">
        <h1 className="page-title">Discover</h1>
        <p className="mt-1 text-sm text-muted">Nearby memories and inspiration for your journal</p>
      </div>

      {/* Near you */}
      <div className="mb-3 flex items-center gap-2">
        <Navigation size={17} className="text-sakura" />
        <h2 className="text-base font-bold text-cream">Near you</h2>
        {!user && <span className="ml-auto text-xs text-muted">Sign in to see your memories</span>}
      </div>

      <div className="card mb-8 overflow-hidden">
        {/* Map */}
        {myLoc ? (
          <div className="relative z-0">
            <MapView
              className="h-[46vh] min-h-[300px] w-full"
              center={[myLoc.lat, myLoc.lng]}
              zoom={14}
              points={mapPoints}
              onOpen={(id) => nav(`/memory/${id}`)}
              recenterSignal={recenterSignal}
            />
            <button
              onClick={() => setRecenterSignal((s) => s + 1)}
              className="absolute bottom-3 right-3 z-[1000] flex h-10 w-10 items-center justify-center rounded-full bg-ink-card text-sakura shadow-card transition hover:bg-ink-cardAlt"
              title="Recenter"
            >
              <LocateFixed size={18} />
            </button>
          </div>
        ) : locating ? (
          <div className="flex h-[260px] items-center justify-center">
            <Spinner className="py-0" label="Finding your location…" />
          </div>
        ) : (
          <div className="flex h-[220px] flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-input text-muted">
              <MapPin size={22} />
            </span>
            <p className="font-semibold text-cream">Location is off</p>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Enable location in your browser to sort your memories by distance.
            </p>
            <button onClick={ensureLocation} className="btn-secondary mt-2 h-10 px-4 text-sm">
              Try again
            </button>
          </div>
        )}

        {/* Nearest list */}
        <div className="p-4 sm:p-5">
          {nearLoading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted">
              <Spinner className="py-0" />
            </div>
          ) : near.length > 0 ? (
            <div>
              {near.map((m, i) => (
                <button
                  key={m.id}
                  onClick={() => nav(`/memory/${m.id}`)}
                  className={`flex w-full items-center gap-3 py-3 text-left transition hover:opacity-80 ${
                    i < near.length - 1 ? 'border-b border-white/[0.05]' : ''
                  }`}
                >
                  {m.thumbnail_url ? (
                    <img src={m.thumbnail_url} alt="" className="h-11 w-11 rounded-xl object-cover" />
                  ) : (
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-ink-input text-muted">
                      <MapPin size={16} />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-cream">
                      {m.title || 'Untitled memory'}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted">
                      {m.location_name || 'Somewhere'} · {shortDate(m.entry_date)}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs font-bold text-sakura">
                    {m.distance_km < 1 ? '<1 km' : `${Math.round(m.distance_km)} km`}
                  </span>
                </button>
              ))}
            </div>
          ) : locDenied ? (
            <p className="py-4 text-center text-xs leading-relaxed text-muted">
              Location is off — enable it to sort memories by distance.
            </p>
          ) : (
            <p className="py-4 text-center text-xs leading-relaxed text-muted">
              No memories with locations yet — add a location to any memory to see it ranked by distance.
            </p>
          )}

          {/* Pagination */}
          {nearTotal > PAGE_SIZE && (
            <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
              <button
                onClick={() => goToPage(nearPage - 1)}
                disabled={nearPage === 0}
                className="flex items-center gap-1 rounded-full border border-ink-border px-3 py-1.5 text-xs font-semibold text-muted transition hover:text-cream disabled:opacity-35"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <p className="text-xs text-muted">
                {nearTotal} memories · {nearPage + 1} / {pageCount}
              </p>
              <button
                onClick={() => goToPage(nearPage + 1)}
                disabled={nearPage >= pageCount - 1}
                className="flex items-center gap-1 rounded-full border border-ink-border px-3 py-1.5 text-xs font-semibold text-muted transition hover:text-cream disabled:opacity-35"
              >
                Next <ChevronRight size={13} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Challenges */}
      <h2 className="mb-1 text-lg font-semibold text-cream sm:text-xl">Challenges</h2>
      <p className="mb-4 text-sm text-faint">Push your journaling practice</p>
      <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible">
        {CHALLENGES.map((ch) => {
          const Icon = ch.icon;
          return (
            <div key={ch.title} className="card w-[220px] shrink-0 p-5 sm:w-auto">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-sakura/12 text-sakura">
                <Icon size={20} />
              </span>
              <p className="text-sm font-semibold text-cream">{ch.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{ch.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
