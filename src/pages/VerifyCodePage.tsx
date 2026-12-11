import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';

export default function VerifyCodePage() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const email = params.get('email') || '';
  const { verifyOTP, resendOTP } = useAuth();
  const { toast } = useToast();

  const [code, setCode] = useState<string[]>(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resent, setResent] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const verifying = useRef(false);

  useEffect(() => {
    if (!email) nav('/login', { replace: true });
  }, [email, nav]);

  useEffect(() => {
    inputs.current[0]?.focus();
  }, []);

  const verify = async (fullCode: string) => {
    if (verifying.current) return;
    verifying.current = true;
    setError('');
    setLoading(true);
    try {
      const { error: err } = await verifyOTP(email, fullCode);
      if (err) throw err;
      toast('Signed in — welcome home 🌸', 'success');

      // Best-effort record of EULA acceptance (requires the admin_panel migration column).
      const acceptedAt = localStorage.getItem('lilidaya_eula_accepted_at');
      if (acceptedAt) {
        supabase.auth
          .getSession()
          .then(({ data: { session } }) => {
            if (session?.user) {
              supabase
                .from('profiles')
                .update({ eula_accepted_at: acceptedAt })
                .eq('id', session.user.id)
                .then(() => {});
            }
          })
          .catch(() => {});
      }
      // Auth state change + router guards will take over
    } catch (err: any) {
      setError(
        /expired/i.test(err?.message || '')
          ? 'That code expired. Request a new one below.'
          : err?.message || 'Invalid code. Try again.',
      );
      setCode(['', '', '', '', '', '']);
      inputs.current[0]?.focus();
    } finally {
      setLoading(false);
      verifying.current = false;
    }
  };

  const handleChange = (value: string, idx: number) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...code];
    next[idx] = digit;
    setCode(next);
    if (digit && idx < 5) inputs.current[idx + 1]?.focus();
    if (!digit && idx > 0) inputs.current[idx - 1]?.focus();
    const joined = next.join('');
    if (joined.length === 6) verify(joined);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
    if (e.key === 'Backspace' && !code[idx] && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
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
    if (digits.length === 6) verify(digits.join(''));
    else inputs.current[digits.length]?.focus();
  };

  const resend = async () => {
    try {
      const { error: err } = await resendOTP(email);
      if (err) throw err;
      setResent(true);
      setError('');
      toast('New code sent to your email', 'success');
    } catch {
      setError('Could not resend the code. Try again.');
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[380px] w-[680px] -translate-x-1/2 rounded-full bg-lavender/10 blur-[110px]" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-5 py-7 sm:px-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="text-2xl">🌸</span>
            <span className="font-serif text-xl italic text-cream">lilidaya</span>
          </Link>
          <button onClick={() => nav('/login')} className="btn-ghost">
            <ArrowLeft size={15} /> Back
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-md animate-fadeUp text-center">
            <div className="mx-auto mb-6 flex h-[72px] w-[72px] items-center justify-center rounded-3xl border-2 border-sakura/25 bg-sakura/10 text-sakura">
              <Lock size={30} />
            </div>
            <h1 className="font-serif text-4xl italic text-cream">Verify your email</h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
              We sent a 6-digit code to <span className="font-semibold text-cream">{email}</span>. Enter
              it below to continue.
            </p>

            <div className="mt-8 flex justify-center gap-2.5" onPaste={handlePaste}>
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
                  disabled={loading}
                  className="h-14 w-11 rounded-2xl border bg-ink-input text-center text-xl font-semibold text-cream outline-none transition focus:ring-2 focus:ring-sakura/20 sm:w-12"
                  style={{ borderColor: digit ? '#EC8FA3' : '#2C2738' }}
                />
              ))}
            </div>

            {loading && (
              <div className="mt-5 flex items-center justify-center gap-2 text-sm text-muted">
                <Loader2 size={16} className="animate-spin text-sakura" /> Verifying…
              </div>
            )}
            {error && <p className="mt-4 text-sm text-[#E88899]">{error}</p>}

            <button onClick={resend} className="mt-7 text-sm text-muted transition hover:text-cream">
              {resent ? "Code resent! Didn't get it again? " : "Didn't get it? "}
              <span className="font-semibold text-sakura">Resend</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
