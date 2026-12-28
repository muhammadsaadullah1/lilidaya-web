import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Mail, Loader2, Check } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { isValidEmail } from '../lib/utils';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.611 20.083H42V20H24v8h11.303C33.654 32.657 29.223 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
      />
      <path
        fill="#FF3D00"
        d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
      />
    </svg>
  );
}

export default function LoginPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const signInWithGoogle = async () => {
    setError('');
    if (!agreed) {
      setError('Please agree to the Terms of Use (EULA) and Privacy Policy to continue.');
      return;
    }
    setGoogleLoading(true);
    try {
      localStorage.setItem('lilidaya_eula_accepted_at', new Date().toISOString());
      const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}home`;
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: { prompt: 'select_account' },
        },
      });
      if (err) throw err;
      // Browser redirects to Google — keep the loading state until navigation.
    } catch (err: any) {
      setGoogleLoading(false);
      setError(err?.message || 'Could not start Google sign-in. Try again.');
    }
  };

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
                Continue with Google, or enter your email and we'll send you a 6-digit code. No password
                needed.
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

              {/* Google sign-in */}
              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={googleLoading || loading}
                className="flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-white font-semibold text-[#1F1F1F] shadow-card transition hover:bg-neutral-100 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {googleLoading ? <Loader2 size={18} className="animate-spin" /> : <GoogleIcon />}
                {googleLoading ? 'Redirecting to Google…' : 'Continue with Google'}
              </button>

              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-white/[0.08]" />
                <span className="text-[11px] text-faint">or continue with email</span>
                <span className="h-px flex-1 bg-white/[0.08]" />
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
                  disabled={loading || googleLoading}
                />
              </div>

              {error && <p className="mt-3 text-sm text-[#E88899]">{error}</p>}

              <button
                type="submit"
                disabled={loading || googleLoading || !email.trim() || !agreed}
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
