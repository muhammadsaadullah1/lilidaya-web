import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Lock, MailOpen, Clock3 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/supabase';
import { Spinner } from '../components/Spinner';
import { daysUntil, localDateStr } from '../lib/utils';

interface CapsuleRow {
  id: string;
  open_date: string;
  created_at: string;
  journal_entries: {
    id: string;
    title?: string;
    thumbnail_url?: string;
  };
}

export default function CapsulesPage() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [capsules, setCapsules] = useState<CapsuleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data } = await db.getCapsules(user.id);
        setCapsules(
          ((data || []) as any[]).map((c) => ({
            id: c.id,
            open_date: c.open_date,
            created_at: c.created_at,
            journal_entries: c.journal_entries,
          })),
        );
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const { sealed, opened } = useMemo(() => {
    const today = localDateStr();
    return {
      sealed: capsules.filter((c) => c.open_date > today).sort((a, b) => a.open_date.localeCompare(b.open_date)),
      opened: capsules.filter((c) => c.open_date <= today).sort((a, b) => b.open_date.localeCompare(a.open_date)),
    };
  }, [capsules]);

  if (loading) return <Spinner label="Opening the vault…" />;

  const CapsuleCard = ({ c, isSealed }: { c: CapsuleRow; isSealed: boolean }) => {
    const entry = c.journal_entries;
    return (
      <button
        onClick={() => !isSealed && entry && nav(`/memory/${entry.id}`)}
        className="card flex w-full items-center gap-3.5 p-4 text-left transition hover:border-white/[0.12]"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sakura/12 text-sakura">
          {isSealed ? <Clock3 size={24} /> : <MailOpen size={24} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-cream">
            {entry?.title || 'Untitled memory'}
          </span>
          <span className="mt-0.5 block text-xs text-muted">
            {isSealed ? 'Sealed' : 'Opened'} ·{' '}
            {new Date(c.open_date + 'T00:00:00').toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
          {isSealed && (
            <span className="mt-1.5 inline-flex rounded-full bg-lavender/15 px-2.5 py-0.5 text-[10px] font-semibold text-lavender">
              {daysUntil(c.open_date)} days to go
            </span>
          )}
        </span>
        {isSealed ? <Lock size={17} className="shrink-0 text-faint" /> : <ChevronRight size={17} className="shrink-0 text-faint" />}
      </button>
    );
  };

  return (
    <div className="animate-fadeUp">
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => nav(-1)} className="icon-btn -ml-2" aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="page-title">Time capsules</h1>
          <p className="mt-0.5 text-sm text-muted">Memories waiting for the right moment</p>
        </div>
      </div>

      {capsules.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
          <span className="text-4xl">⏳</span>
          <p className="font-semibold text-cream">No capsules yet</p>
          <p className="max-w-xs text-sm leading-relaxed text-muted">
            Write a memory, then lock it as a time capsule to open on a future date.
          </p>
        </div>
      ) : (
        <div className="space-y-7">
          {sealed.length > 0 && (
            <section>
              <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">Sealed ({sealed.length})</h2>
              <div className="space-y-2.5">
                {sealed.map((c) => (
                  <CapsuleCard key={c.id} c={c} isSealed />
                ))}
              </div>
            </section>
          )}
          {opened.length > 0 && (
            <section>
              <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted">Opened ({opened.length})</h2>
              <div className="space-y-2.5">
                {opened.map((c) => (
                  <CapsuleCard key={c.id} c={c} isSealed={false} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
