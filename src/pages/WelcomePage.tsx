import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Camera, Compass, Heart, Lock, Mic, Sparkles, Clock3, Flower2 } from 'lucide-react';
import { FAQ_ITEMS } from '../seo';

const PETALS = [
  { top: '10%', left: '8%', size: 22, delay: '0s' },
  { top: '18%', left: '82%', size: 16, delay: '1.1s' },
  { top: '32%', left: '64%', size: 13, delay: '2.2s' },
  { top: '12%', left: '44%', size: 11, delay: '0.6s' },
  { top: '26%', left: '26%', size: 15, delay: '1.6s' },
  { top: '44%', left: '90%', size: 12, delay: '2.8s' },
];

const FEATURES = [
  {
    icon: BookOpen,
    color: '#EC8FA3',
    title: 'Write your story',
    description: 'Journal with text, voice, photos and moods. Quick thoughts or deep reflections — it all fits.',
  },
  {
    icon: Flower2,
    color: '#A8D8C8',
    title: 'Grow a mood garden',
    description: 'Every mood you record blooms a flower, turning your feelings into something beautiful.',
  },
  {
    icon: Compass,
    color: '#C4B5E0',
    title: 'Discover daily',
    description: 'Challenges, memory islands, and memories-on-this-day keep your journaling inspired.',
  },
  {
    icon: Lock,
    color: '#E8D48C',
    title: 'Seal a time capsule',
    description: 'Lock a memory away and reopen it at the perfect moment in the future.',
  },
];

export default function WelcomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-sakura/10 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-lavender/10 blur-[110px]" />
      <div className="pointer-events-none absolute -right-40 top-2/3 h-[380px] w-[380px] rounded-full bg-mint/[0.07] blur-[110px]" />

      {/* Floating petals */}
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="pointer-events-none absolute animate-floaty select-none"
          style={{ top: p.top, left: p.left, fontSize: p.size, animationDelay: p.delay }}
        >
          🌸
        </span>
      ))}

      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-7 sm:px-8">
        {/* Nav */}
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">🌸</span>
            <span className="font-serif text-xl italic text-cream">lilidaya</span>
          </div>
          <Link
            to="/login"
            className="rounded-full border border-ink-border bg-ink-card/70 px-5 py-2.5 text-sm font-semibold text-cream backdrop-blur transition hover:border-white/15"
          >
            Sign in
          </Link>
        </nav>

        {/* Hero */}
        <section className="mx-auto mt-16 max-w-3xl text-center sm:mt-24">
          <p className="mb-6 animate-fadeUp font-serif text-sm italic tracking-[0.18em] text-faint sm:text-base">
            今日の物語を、明日の宝物に。
          </p>
          <h1 className="animate-fadeUp font-serif text-[42px] italic leading-[1.12] text-cream sm:text-6xl md:text-7xl">
            Every moment
            <br />
            deserves a <span className="text-sakura">page</span> 🌸
          </h1>
          <p className="mx-auto mt-6 max-w-xl animate-fadeUp text-balance text-[15px] leading-relaxed text-muted sm:text-lg" style={{ animationDelay: '0.1s' }}>
            lilidaya is a private journal app — write your diary, capture photos and voice notes,
            grow your mood garden, and relive your memories beautifully, all in one calm place.
          </p>
          <div className="mt-10 flex animate-fadeUp flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: '0.2s' }}>
            <Link to="/login" className="btn-primary w-full sm:w-auto">
              Start your journey <ArrowRight size={17} />
            </Link>
            <Link to="/login" className="btn-secondary w-full sm:w-auto">
              I already have an account
            </Link>
          </div>
          <p className="mt-5 animate-fadeUp text-xs text-faint" style={{ animationDelay: '0.3s' }}>
            Free to start · No password · Sign in with a 6-digit email code
          </p>
        </section>

        {/* Preview card */}
        <section className="mx-auto mt-16 max-w-md sm:mt-20">
          <div className="card relative overflow-hidden p-5">
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sakura/10 blur-2xl" />
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-faint">Wednesday, May 14</p>
              <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-1 text-[10px] font-semibold text-gold">
                ✨ Amazing
              </span>
            </div>
            <h3 className="mt-3 font-serif text-2xl italic text-cream">Cherry blossoms by the river</h3>
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
              Walked home the long way tonight. The whole street smelled like spring and I stopped to
              watch the petals fall for a while…
            </p>
            <div className="mt-4 flex items-center gap-2">
              <span className="chip chip-active">#spring</span>
              <span className="chip text-lavender" style={{ borderColor: 'rgba(196,181,224,0.35)' }}>
                <Heart size={11} /> with Momo
              </span>
              <span className="ml-auto flex items-center gap-1 text-[11px] text-faint">
                <Mic size={11} /> 0:42
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="flex h-20 items-center justify-center rounded-2xl bg-gradient-to-br from-sakura/25 to-lavender/15 text-2xl">
                🌸
              </div>
              <div className="flex items-center gap-2.5 rounded-2xl bg-ink-input px-3.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sakura/15 text-sakura">
                  <Camera size={16} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-cream">3 photos</p>
                  <p className="text-[10px] text-faint">attached today</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto mt-24 max-w-5xl">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sakura">Everything you need</p>
            <h2 className="mt-3 font-serif text-3xl italic text-cream sm:text-4xl">
              A calm home for your memories
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="card group p-6 transition duration-200 hover:-translate-y-0.5 hover:border-white/[0.12]"
                >
                  <span
                    className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl transition group-hover:scale-105"
                    style={{ backgroundColor: f.color + '1c' }}
                  >
                    <Icon size={22} style={{ color: f.color }} />
                  </span>
                  <h3 className="text-base font-semibold text-cream">{f.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{f.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Strip */}
        <section className="mx-auto mt-16 max-w-3xl">
          <div className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/[0.06] bg-ink-card/60 px-6 py-6 text-sm text-muted sm:flex-row sm:gap-10">
            <span className="flex items-center gap-2">
              <Sparkles size={15} className="text-sakura" /> 9 memory types
            </span>
            <span className="flex items-center gap-2">
              <Clock3 size={15} className="text-gold" /> Time capsules
            </span>
            <span className="flex items-center gap-2">
              <Heart size={15} className="text-mint" /> Streaks & moods
            </span>
            <span className="flex items-center gap-2">
              <Camera size={15} className="text-lavender" /> Photos, video & voice
            </span>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto mt-20 max-w-3xl">
          <div className="mb-8 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sakura">Questions</p>
            <h2 className="mt-3 font-serif text-3xl italic text-cream sm:text-4xl">
              Your journal app, answered
            </h2>
          </div>
          <div className="space-y-3">
            {FAQ_ITEMS.map((item) => (
              <details
                key={item.q}
                className="group card px-5 py-4 transition open:border-white/[0.12]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-cream [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="text-lg leading-none text-sakura transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="mt-20 border-t border-white/[0.05] pt-8">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="font-serif text-lg italic text-muted">lilidaya</p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              {[
                { to: '/privacy', label: 'Privacy' },
                { to: '/terms', label: 'Terms & EULA' },
                { to: '/data-we-collect', label: 'Data we collect' },
                { to: '/age-sustainability', label: 'Age & sustainability' },
                { to: '/delete-account', label: 'Delete account' },
                { to: '/about', label: 'About' },
                { to: '/marketing', label: 'Press' },
              ].map((link) => (
                <Link key={link.to} to={link.to} className="text-[11px] text-faint transition hover:text-muted">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <p className="mt-6 text-center text-xs text-faint sm:text-left">
            Your data stays yours. Made with 🌸 for the moments that matter.
          </p>
        </footer>
      </div>
    </div>
  );
}
