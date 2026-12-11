import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BellRing,
  Bell,
  Clock3,
  ShieldCheck,
  FileText,
  Database,
  Leaf,
  Trash2,
  Info,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/supabase';
import { Spinner } from '../components/Spinner';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/utils';

export default function SettingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dailyReminder, setDailyReminder] = useState(false);
  const [reminderTime, setReminderTime] = useState('20:00');

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const { data } = await db.getSettings(user.id);
        const s = ((data as any)?.settings || {}) as any;
        setDailyReminder(!!s.dailyReminder);
        if (typeof s.reminderTime === 'string') setReminderTime(s.reminderTime);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const save = async (settings: Record<string, unknown>) => {
    if (!user) return;
    setSaving(true);
    try {
      await db.saveSettings(user.id, settings);
    } catch (e) {
      console.error(e);
      toast('Could not save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleReminder = async (value: boolean) => {
    setDailyReminder(value);
    if (value && 'Notification' in window) {
      try {
        await Notification.requestPermission();
      } catch {
        /* ignore */
      }
    }
    await save({ dailyReminder: value, reminderTime });
    toast(value ? 'Daily reminder on' : 'Daily reminder off', 'success');
  };

  const changeTime = async (value: string) => {
    setReminderTime(value);
    await save({ dailyReminder, reminderTime: value });
  };

  if (loading) return <Spinner label="Loading settings…" />;

  return (
    <div className="mx-auto max-w-2xl animate-fadeUp">
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => nav(-1)} className="icon-btn -ml-2" aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-cream">Settings</h1>
      </div>

      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-faint">Reminders</h2>
      <div className="card mb-6 divide-y divide-white/[0.05] px-5">
        <div className="flex items-center gap-4 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sakura/12 text-sakura">
            <BellRing size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-cream">Daily writing reminder</p>
            <p className="mt-0.5 text-xs text-muted">Get a nudge to capture your day.</p>
          </div>
          <button
            onClick={() => toggleReminder(!dailyReminder)}
            disabled={saving}
            className={cn(
              'relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-60',
              dailyReminder ? 'bg-sakura' : 'bg-ink-input',
            )}
            role="switch"
            aria-checked={dailyReminder}
          >
            <span className={cn('absolute top-1 h-5 w-5 rounded-full bg-ink transition-all', dailyReminder ? 'left-6' : 'left-1')} />
          </button>
        </div>

        {dailyReminder && (
          <div className="flex items-center gap-4 py-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold/10 text-gold">
              <Clock3 size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-cream">Reminder time</p>
              <p className="mt-0.5 text-xs text-muted">
                Allow notifications in your browser to receive it.
              </p>
            </div>
            <input
              type="time"
              value={reminderTime}
              onChange={(e) => changeTime(e.target.value)}
              className="rounded-xl border border-ink-border bg-ink-input px-3 py-2 text-sm text-cream outline-none [color-scheme:dark] focus:border-sakura/60"
            />
          </div>
        )}
      </div>

      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-faint">Notifications</h2>
      <div className="card mb-6 px-5">
        <div className="flex items-center gap-4 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-input text-muted">
            <Bell size={18} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-cream">Browser notifications</p>
            <p className="mt-0.5 text-xs text-muted">
              Status:{' '}
              {'Notification' in window ? Notification.permission : 'unsupported'}
            </p>
          </div>
          {'Notification' in window && Notification.permission === 'default' && (
            <button
              onClick={async () => {
                const p = await Notification.requestPermission();
                toast(p === 'granted' ? 'Notifications enabled' : 'Permission not granted', p === 'granted' ? 'success' : 'info');
              }}
              className="btn-secondary h-9 px-4 text-xs"
            >
              Enable
            </button>
          )}
        </div>
      </div>

      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-faint">Legal & about</h2>
      <div className="card mb-6 divide-y divide-white/[0.05] px-4">
        {[
          { to: '/privacy', icon: ShieldCheck, label: 'Privacy policy' },
          { to: '/terms', icon: FileText, label: 'Terms of service & EULA' },
          { to: '/data-we-collect', icon: Database, label: 'Data we collect' },
          { to: '/age-sustainability', icon: Leaf, label: 'Age & sustainability' },
          { to: '/about', icon: Info, label: 'About lilidaya' },
          { to: '/delete-account', icon: Trash2, label: 'Delete account' },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to} className="flex items-center gap-3 py-3.5 transition hover:opacity-80">
              <Icon size={17} className={item.to === '/delete-account' ? 'text-[#E88899]' : 'text-muted'} />
              <span className={`flex-1 text-sm ${item.to === '/delete-account' ? 'text-[#E88899]' : 'text-cream'}`}>
                {item.label}
              </span>
              <ChevronRight size={16} className="text-faint" />
            </Link>
          );
        })}
      </div>

      <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-faint">About</h2>
      <div className="card divide-y divide-white/[0.05] px-5">
        <div className="flex items-center justify-between py-4">
          <span className="text-sm font-semibold text-cream">Version</span>
          <span className="text-xs text-muted">1.0.0</span>
        </div>
        <div className="flex items-center justify-between py-4">
          <span className="text-sm font-semibold text-cream">Privacy</span>
          <span className="text-xs text-muted">Your data stays yours</span>
        </div>
      </div>
    </div>
  );
}
