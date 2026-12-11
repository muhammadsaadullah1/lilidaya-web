import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Check, Diamond, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';

const PREMIUM_FEATURES = [
  'Unlimited journal entries',
  'All 9 memory types unlocked',
  'Time capsule vault',
  'Voice & photo journals',
  'Priority support',
];

const FREE_FEATURES = ['5 journal entries per month', '3 memory types', 'Basic support'];

export default function PaywallPage() {
  const nav = useNavigate();
  const { user, needsPaywall, completePaywall, activatePremium } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState<'premium' | 'free' | null>(null);
  const [isPremium, setIsPremium] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('is_premium')
      .eq('id', user.id)
      .single()
      .then(({ data }) => setIsPremium(!!(data as any)?.is_premium));
  }, [user]);

  const startPremium = async () => {
    setBusy('premium');
    try {
      await activatePremium();
      setIsPremium(true);
      toast('Premium unlocked — enjoy every feature 🌸', 'success');
      nav('/home', { replace: true });
    } catch {
      toast('Could not activate Premium. Try again.', 'error');
    } finally {
      setBusy(null);
    }
  };

  const continueFree = async () => {
    setBusy('free');
    try {
      if (needsPaywall) await completePaywall();
      if (needsPaywall) nav('/home', { replace: true });
      else nav(-1);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[460px] w-[760px] -translate-x-1/2 rounded-full bg-sakura/12 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-lg px-5 pb-14 pt-10 sm:px-6">
        <Link to="/" className="mb-10 flex items-center justify-center gap-2.5">
          <span className="text-2xl">🌸</span>
          <span className="font-serif text-xl italic text-cream">lilidaya</span>
        </Link>

        <div className="text-center">
          <div className="mx-auto mb-5 flex h-[88px] w-[88px] items-center justify-center rounded-full bg-sakura/12">
            <Diamond size={40} className="text-sakura" />
          </div>
          <h1 className="font-serif text-[34px] italic leading-tight text-cream">
            Unlock the
            <br />
            full experience 🌸
          </h1>
          <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Capture unlimited memories and access every feature. Cancel anytime.
          </p>
        </div>

        {/* Premium card */}
        <div className="relative mt-9 rounded-3xl border-[1.5px] border-sakura/60 bg-ink-card p-6 shadow-glow">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-sakura px-4 py-1 text-[10px] font-bold tracking-wider text-white">
            BEST VALUE
          </span>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-base font-semibold text-cream">Premium</p>
              <p className="mt-1 text-3xl font-bold text-sakura">
                $4.99
                <span className="text-sm font-normal text-muted">/month</span>
              </p>
            </div>
            <Sparkles size={28} className="text-gold" />
          </div>

          <ul className="mt-5 space-y-2.5">
            {PREMIUM_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-muted">
                <Check size={16} className="shrink-0 text-sakura" /> {f}
              </li>
            ))}
          </ul>

          <button onClick={startPremium} disabled={busy !== null || isPremium} className="btn-primary mt-6 w-full">
            {busy === 'premium' ? (
              <Loader2 size={17} className="animate-spin" />
            ) : isPremium ? (
              <Check size={17} />
            ) : null}
            {isPremium ? "You're Premium" : 'Start Premium'}
          </button>
          <p className="mt-2.5 text-center text-[10px] text-faint">
            Demo checkout — activates Premium on your account instantly.
          </p>
        </div>

        {/* Free card */}
        <div className="mt-4 rounded-3xl border border-ink-border bg-ink-card p-6">
          <div className="flex items-center justify-between">
            <p className="text-base font-semibold text-cream">Free</p>
            <p className="text-2xl font-bold text-cream">
              $0<span className="text-sm font-normal text-muted">/month</span>
            </p>
          </div>
          <ul className="mt-4 space-y-2">
            {FREE_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-muted">
                <Check size={16} className="shrink-0 text-faint" /> {f}
              </li>
            ))}
          </ul>
        </div>

        <button onClick={continueFree} disabled={busy !== null} className="mt-5 h-11 w-full text-sm font-semibold text-muted transition hover:text-cream">
          {busy === 'free' ? 'Setting up…' : 'Continue with Free'}
        </button>

        <p className="mt-5 text-center text-[11px] leading-relaxed text-faint">
          By continuing you agree to our{' '}
          <Link to="/terms" target="_blank" className="text-muted underline decoration-white/20 hover:text-cream">
            Terms of Use (EULA)
          </Link>{' '}
          and{' '}
          <Link to="/privacy" target="_blank" className="text-muted underline decoration-white/20 hover:text-cream">
            Privacy Policy
          </Link>
          .
        </p>

        <p className="mt-9 text-center text-[11px] leading-relaxed text-faint">
          Premium is billed monthly and can be cancelled anytime. Your memories always stay yours.
        </p>
      </div>
    </div>
  );
}
