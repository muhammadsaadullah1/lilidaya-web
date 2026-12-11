import { Link } from 'react-router-dom';
import { ArrowRight, Copy, Download, Mail, Share2 } from 'lucide-react';
import PageShell, { LegalSection } from './legal/PageShell';
import { SITE } from '../config/site';
import { useToast } from '../context/ToastContext';

const SHORTS = {
  tagline: 'Every moment deserves a page. 🌸',
  oneLiner: 'lilidaya — a beautiful place for your memories. Journal, capture photos and voice notes, grow a mood garden, and seal time capsules.',
  appStore:
    'Your memories, beautifully kept. lilidaya is a calm, private journal for diary entries, photos, voice notes, moods, and time capsules. Free on iOS, Android, and the web.',
  hashtags: '#lilidaya #journaling #memorykeeping #digitaldiary #mindfuljournal',
};

export default function MarketingPage() {
  const { toast } = useToast();

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast(`${label} copied`, 'success');
    } catch {
      toast('Could not copy. Select the text manually.', 'error');
    }
  };

  return (
    <PageShell
      title="Media & marketing"
      subtitle="Everything a creator, reviewer, or partner needs to talk about lilidaya — brand, boilerplate copy, feature highlights, and press contact."
      updated={SITE.effectiveDate}
    >
      <LegalSection title="Brand essentials">
        <div className="card p-6">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl border border-sakura/25 bg-sakura/10 text-3xl">
              🌸
            </span>
            <div>
              <p className="font-serif text-2xl italic text-cream">lilidaya</p>
              <p className="mt-1 text-sm text-muted">{SHORTS.tagline}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-2.5 text-sm sm:grid-cols-2">
            <div className="rounded-2xl bg-ink-input px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-faint">Primary colour</p>
              <p className="mt-1 flex items-center gap-2 text-muted">
                <span className="h-4 w-4 rounded-full bg-sakura" /> Sakura · #EC8FA3
              </p>
            </div>
            <div className="rounded-2xl bg-ink-input px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-faint">Background</p>
              <p className="mt-1 flex items-center gap-2 text-muted">
                <span className="h-4 w-4 rounded-full border border-white/20 bg-ink" /> Ink · #100E15
              </p>
            </div>
            <div className="rounded-2xl bg-ink-input px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-faint">Typography</p>
              <p className="mt-1 text-muted">Playfair Display (italic) + DM Sans</p>
            </div>
            <div className="rounded-2xl bg-ink-input px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-faint">Tone</p>
              <p className="mt-1 text-muted">Warm, calm, intimate, playful</p>
            </div>
          </div>
        </div>
      </LegalSection>

      <LegalSection title="Boilerplate copy">
        {[
          { label: 'One-liner', value: SHORTS.oneLiner },
          { label: 'Store description', value: SHORTS.appStore },
          { label: 'Hashtags', value: SHORTS.hashtags },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-white/[0.06] bg-ink-card p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-wider text-faint">{item.label}</p>
              <button
                onClick={() => copy(item.value, item.label)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-sakura transition hover:text-sakura-light"
              >
                <Copy size={12} /> Copy
              </button>
            </div>
            <p className="text-sm leading-relaxed text-muted">{item.value}</p>
          </div>
        ))}
      </LegalSection>

      <LegalSection title="Feature highlights for coverage">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {[
            '9 memory types — from quick thoughts to dreams and daily reflections',
            'Photos, videos, and in-app voice journaling',
            'Mood garden, day streaks, and weekly reflection',
            'Time capsules that seal memories until a future date',
            'Memory islands (albums) and “On this day” resurfacing',
            'Map of your memories and nearby discoveries',
            'Friends by invitation — private journals stay private',
            'Available on iOS, Android, and the web',
          ].map((f) => (
            <div key={f} className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-ink-card px-4 py-3 text-sm text-muted">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sakura" />
              {f}
            </div>
          ))}
        </div>
      </LegalSection>

      <LegalSection title="Screenshots & assets">
        <p>
          Brand name, logo (🌸), colours and typography are ready to use in reviews and creator
          content. For high-resolution screenshots and press assets, email us and we'll send a
          packaged folder.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <a href={`mailto:${SITE.supportEmail}?subject=lilidaya%20press%20kit%20request`} className="btn-secondary h-10 px-4 text-sm">
            <Download size={15} /> Request press kit
          </a>
          <a href={`mailto:${SITE.supportEmail}?subject=lilidaya%20partnership`} className="btn-secondary h-10 px-4 text-sm">
            <Share2 size={15} /> Partnership enquiry
          </a>
        </div>
      </LegalSection>

      <LegalSection title="Press contact">
        <div className="flex items-center gap-3 rounded-2xl border border-white/[0.06] bg-ink-card px-5 py-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sakura/12 text-sakura">
            <Mail size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold text-cream">Media & partnerships</p>
            <a href={`mailto:${SITE.supportEmail}`} className="text-xs text-sakura hover:underline">
              {SITE.supportEmail}
            </a>
          </div>
        </div>
        <p className="text-xs text-faint">
          We aim to respond within 2 business days. For account deletion, use the{' '}
          <Link to="/delete-account" className="text-sakura hover:underline">
            delete account page
          </Link>
          .
        </p>
        <Link to="/login" className="btn-primary mt-2 h-10 w-fit px-4 text-sm">
          Try lilidaya <ArrowRight size={15} />
        </Link>
      </LegalSection>
    </PageShell>
  );
}
