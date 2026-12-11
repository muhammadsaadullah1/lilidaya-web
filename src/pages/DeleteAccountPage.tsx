import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { SITE } from '../config/site';
import SiteFooter from '../components/SiteFooter';

export default function DeleteAccountPage() {
  const { user, deleteAccount } = useAuth();
  const nav = useNavigate();

  const [confirmText, setConfirmText] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  // OTP verification state
  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const verifyingRef = useRef(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  const sendCode = async () => {
    if (!user?.email) {
      setOtpError('No email on this account. Use the email request option below.');
      return;
    }
    setSending(true);
    setOtpError('');
    try {
      const { error: err } = await supabase.auth.signInWithOtp({
        email: user.email,
        options: { shouldCreateUser: false, emailRedirectTo: undefined },
      });
      if (err) throw err;
      setOtpSent(true);
      setCooldown(60);
      setCode(['', '', '', '', '', '']);
      window.setTimeout(() => inputs.current[0]?.focus(), 50);
    } catch (err: any) {
      const msg = String(err?.message || '');
      setOtpError(
        /rate|limit|seconds/i.test(msg)
          ? 'Please wait a moment before requesting another code.'
          : msg || 'Could not send the verification code. Try again.',
      );
    } finally {
      setSending(false);
    }
  };

  const verifyCode = async (fullCode: string) => {
    if (!user?.email || verifyingRef.current) return;
    verifyingRef.current = true;
    setVerifying(true);
    setOtpError('');
    try {
      const { error: err } = await supabase.auth.verifyOtp({
        email: user.email,
        token: fullCode,
        type: 'email',
      });
      if (err) throw err;
      setVerified(true);
    } catch (err: any) {
      setOtpError(
        /expired/i.test(err?.message || '')
          ? 'That code expired. Request a new one.'
          : err?.message || 'Invalid code. Try again.',
      );
      setCode(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setVerifying(false);
      verifyingRef.current = false;
    }
  };

  const handleChange = (value: string, idx: number) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[idx] = digit;
    setCode(next);
    if (digit && idx < 5) inputs.current[idx + 1]?.focus();
    if (!digit && idx > 0) inputs.current[idx - 1]?.focus();
    if (next.join('').length === 6) verifyCode(next.join(''));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) inputs.current[idx - 1]?.focus();
    if (e.key === 'ArrowLeft' && idx > 0) inputs.current[idx - 1]?.focus();
    if (e.key === 'ArrowRight' && idx < 5) inputs.current[idx + 1]?.focus();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6).split('');
    if (!digits.length) return;
    const next = ['', '', '', '', '', ''];
    digits.forEach((d, i) => (next[i] = d));
    setCode(next);
    if (digits.length === 6) verifyCode(digits.join(''));
    else inputs.current[digits.length]?.focus();
  };

  const canDelete = verified && confirmText.trim().toUpperCase() === 'DELETE' && acknowledged;

  const handleDelete = async () => {
    if (!canDelete) return;
    setBusy(true);
    setError('');
    const { error: err } = await deleteAccount();
    setBusy(false);
    if (err) {
      setError(err.message || 'Could not delete your account. Try again or email us.');
      return;
    }
    setDone(true);
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[360px] w-[680px] -translate-x-1/2 rounded-full bg-[#E88899]/[0.08] blur-[120px]" />

      <header className="relative mx-auto flex w-full max-w-3xl items-center justify-between px-5 py-6 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="text-xl">🌸</span>
          <span className="font-serif text-lg italic text-cream">lilidaya</span>
        </Link>
        <Link to="/" className="btn-ghost text-xs">
          <ArrowLeft size={14} /> Home
        </Link>
      </header>

      <main className="relative mx-auto w-full max-w-2xl flex-1 px-5 pb-16 sm:px-8">
        {done ? (
          <div className="mx-auto max-w-md animate-fadeUp py-16 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint/10 text-mint">
              <Check size={30} />
            </span>
            <h1 className="mt-5 font-serif text-3xl italic text-cream">Your account is deleted</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              All your journal entries, photos, voice notes, and profile data have been removed.
              Backups roll off within 30 days. Thank you for letting us be part of your story. 🌸
            </p>
            <button onClick={() => nav('/')} className="btn-secondary mt-6 h-11 px-6 text-sm">
              Back to home
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-col items-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-3xl border border-[#E88899]/25 bg-[#E88899]/10 text-[#E88899]">
                <ShieldAlert size={30} />
              </span>
              <h1 className="mt-4 font-serif text-4xl italic text-cream">Delete your account</h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                You can permanently delete your lilidaya account and all of its content here. This
                works for both the mobile app and the website.
              </p>
            </div>

            <div className="card mb-5 p-5">
              <p className="mb-3 text-sm font-semibold text-cream">What will be deleted</p>
              <ul className="grid gap-2 text-sm text-muted sm:grid-cols-2">
                {[
                  'All journal entries and memory blocks',
                  'Photos, videos and voice notes',
                  'Moods, tags, people and albums',
                  'Time capsules and streaks',
                  'Friends, requests and notifications',
                  'Your profile and sign-in account',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Trash2 size={13} className="mt-1 shrink-0 text-[#E88899]" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-start gap-2 rounded-2xl border border-gold/25 bg-gold/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-gold/90">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                This action is permanent and cannot be undone. Consider exporting anything you want to
                keep first.
              </div>
            </div>

            {user ? (
              <>
                {/* Step 1 — verify identity with OTP (always required) */}
                {!verified && (
                  <div className="card p-5">
                    <div className="flex items-start gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sakura/12 text-sakura">
                        <ShieldCheck size={19} />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-cream">Step 1 · Verify it's you</p>
                        <p className="mt-1 text-xs leading-relaxed text-muted">
                          For your security, we'll email a 6-digit code to{' '}
                          <span className="font-semibold text-cream">{user.email}</span>. Enter it to
                          unlock deletion.
                        </p>
                      </div>
                    </div>

                    {!otpSent ? (
                      <button onClick={sendCode} disabled={sending} className="btn-primary mt-4 w-full">
                        {sending ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                        {sending ? 'Sending code…' : 'Send verification code'}
                      </button>
                    ) : (
                      <>
                        <div className="mt-5 flex justify-center gap-2" onPaste={handlePaste}>
                          {code.map((digit, i) => (
                            <input
                              key={i}
                              ref={(el) => (inputs.current[i] = el)}
                              value={digit}
                              onChange={(e) => handleChange(e.target.value, i)}
                              onKeyDown={(e) => handleKeyDown(e, i)}
                              inputMode="numeric"
                              autoComplete="one-time-code"
                              maxLength={1}
                              disabled={verifying}
                              className="h-12 w-10 rounded-xl border bg-ink-input text-center text-lg font-semibold text-cream outline-none transition focus:ring-2 focus:ring-sakura/20 sm:w-11"
                              style={{ borderColor: digit ? '#EC8FA3' : '#2C2738' }}
                            />
                          ))}
                        </div>

                        {verifying && (
                          <p className="mt-3 flex items-center justify-center gap-2 text-xs text-muted">
                            <Loader2 size={14} className="animate-spin text-sakura" /> Verifying…
                          </p>
                        )}

                        <div className="mt-4 flex items-center justify-between gap-3">
                          <p className="text-xs text-faint">Code sent to {user.email}</p>
                          <button
                            onClick={sendCode}
                            disabled={sending || cooldown > 0}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sakura transition hover:text-sakura-light disabled:text-faint"
                          >
                            <RefreshCw size={12} className={sending ? 'animate-spin' : ''} />
                            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                          </button>
                        </div>
                      </>
                    )}

                    {otpError && <p className="mt-3 text-sm text-[#E88899]">{otpError}</p>}
                  </div>
                )}

                {/* Step 2 — final confirmation (only after OTP) */}
                {verified && (
                  <div className="card animate-fadeUp p-5">
                    <div className="mb-4 flex items-center gap-2 rounded-2xl border border-mint/25 bg-mint/[0.06] px-3.5 py-2.5 text-xs font-semibold text-mint">
                      <ShieldCheck size={15} /> Identity verified — it's really you.
                    </div>

                    <p className="text-sm font-semibold text-cream">
                      Step 2 · Confirm deletion
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      One last confirmation. This permanently deletes the account for{' '}
                      <span className="font-semibold text-cream">{user.email}</span>.
                    </p>

                    <label className="mt-4 block text-xs font-semibold text-muted">
                      Type <span className="text-[#E88899]">DELETE</span> to confirm
                    </label>
                    <input
                      value={confirmText}
                      onChange={(e) => setConfirmText(e.target.value)}
                      placeholder="DELETE"
                      className="input mt-2"
                      autoComplete="off"
                    />
                    <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-muted">
                      <input
                        type="checkbox"
                        checked={acknowledged}
                        onChange={(e) => setAcknowledged(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-white/20 bg-ink-input accent-[#E88899]"
                      />
                      I understand that all my journal entries and media will be permanently deleted
                      and cannot be recovered.
                    </label>

                    {error && <p className="mt-3 text-sm text-[#E88899]">{error}</p>}

                    <button
                      onClick={handleDelete}
                      disabled={!canDelete || busy}
                      className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#B85C6B] px-6 text-sm font-semibold text-white transition hover:bg-[#C46575] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {busy ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
                      {busy ? 'Deleting your account…' : 'Permanently delete my account'}
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="card p-5">
                <p className="flex items-center gap-2 text-sm font-semibold text-cream">
                  <KeyRound size={16} className="text-sakura" /> Sign in to delete your account
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">
                  For your safety, deletion requires you to be signed in and to verify a one-time code
                  sent to your email. Sign in, then return to this page.
                </p>
                <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                  <Link to="/login" className="btn-primary flex-1">
                    Sign in
                  </Link>
                  <a
                    href={`mailto:${SITE.supportEmail}?subject=Account%20deletion%20request`}
                    className="btn-secondary flex-1"
                  >
                    <Mail size={15} /> Request by email
                  </a>
                </div>
                <p className="mt-3 text-xs text-faint">
                  If you sign in above, come back to <span className="text-muted">/delete-account</span>{' '}
                  to complete verification and deletion. Email requests are processed within 30 days.
                </p>
              </div>
            )}

            <p className="mt-6 text-center text-xs text-faint">
              Need help? Visit the{' '}
              <Link to="/about" className="text-sakura hover:underline">
                About page
              </Link>{' '}
              or review our{' '}
              <Link to="/privacy" className="text-sakura hover:underline">
                Privacy Policy
              </Link>
              .
            </p>
          </>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
