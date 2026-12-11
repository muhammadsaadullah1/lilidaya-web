import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail, Loader2, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { isValidEmail } from '../lib/utils';

export default function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const sendOTP = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError('');
    const clean = email.trim().toLowerCase();
    if (!isValidEmail(clean)) {
      setError('Please enter a valid email address');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms of Use (EULA) and Privacy Policy to continue.');
      return;
    }
    localStorage.setItem('lilidaya_eula_accepted_at', new Date().toISOString());
    setLoading(true);
    try {
      const { error: err } = await supabase.auth.signInWithOtp({
        email: clean,
        options: { shouldCreateUser: true, emailRedirectTo: undefined },
      });
      if (err) throw err;
      nav(`/verify?email=${encodeURIComponent(clean)}`);
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (/network|fetch|connect|timeout|ECONN/i.test(msg)) {
        setError('Network error. Check your internet connection and try again.');
      } else {
        setError(msg || 'Could not send code. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[380px] w-[680px] -translate-x-1/2 rounded-full bg-sakura/10 blur-[110px]" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-7 sm:px-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="text-2xl">🌸</span>
            <span className="font-serif text-xl italic text-cream">lilidaya</span>
          </Link>
          <Link to="/" className="btn-ghost">
            <ArrowLeft size={15} /> Back
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-md animate-fadeUp">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border-2 border-sakura/25 bg-sakura/10 text-4xl">
                🌸
              </div>
              <h1 className="font-serif text-4xl italic text-cream">Welcome back</h1>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
                Enter your email to sign in or create an account. No password needed — we'll send you a
                6-digit code.
              </p>
            </div>

            <form onSubmit={sendOTP} className="card p-6">
              {/* EULA acceptance — at the top, required */}
              <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-ink-border bg-ink-input/60 px-3.5 py-3">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={agreed}
                  aria-label="I agree to the Terms of Use (EULA) and Privacy Policy"
                  onClick={() => setAgreed(!agreed)}
                  className={
                    (agreed
                      ? 'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-sakura bg-sakura text-ink'
                      : 'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-white/25 bg-transparent text-transparent') +
                    ' transition'
                  }
                >
                  <Check size={11} strokeWidth={3} />
                </button>
                <p className="text-xs leading-relaxed text-muted">
                  I agree to the{' '}
                  <Link
                    to="/terms"
                    target="_blank"
                    className="font-semibold text-sakura hover:underline"
                  >
                    Terms of Use (EULA)
                  </Link>{' '}
                  and{' '}
                  <Link
                    to="/privacy"
                    target="_blank"
                    className="font-semibold text-sakura hover:underline"
                  >
                    Privacy Policy
                  </Link>
                  . I understand I must be 13 or older (or have guardian consent).
                </p>
              </div>

              <label className="label">Email address</label>
              <div className="relative">
                <Mail size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-faint" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  autoFocus
                  autoComplete="email"
                  className="input pl-11"
                  disabled={loading}
                />
              </div>

              {error && <p className="mt-3 text-sm text-[#E88899]">{error}</p>}

              <button
                type="submit"
                disabled={loading || !email.trim() || !agreed}
                className="btn-primary mt-5 w-full"
              >
                {loading ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={17} />}
                {loading ? 'Sending code…' : 'Send code'}
              </button>

              <p className="mt-4 text-center text-xs leading-relaxed text-faint">
                No password needed. Your data stays yours — see{' '}
                <Link to="/data-we-collect" target="_blank" className="text-muted underline decoration-white/20 hover:text-cream">
                  what we collect
                </Link>
                .
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
