import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Compass, Heart, Lock, Mic, Sparkles } from 'lucide-react';
import PageShell, { LegalSection } from './legal/PageShell';
import { SITE } from '../config/site';

export default function AboutPage() {
  return (
    <PageShell
      title="About lilidaya"
      subtitle="A small, intentional app for the moments that make up a life — built to feel like a beautiful paper journal, not another social network."
      updated={SITE.effectiveDate}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Heart, color: '#EC8FA3', title: 'Made for memories', desc: 'Diary entries, photos, voice notes, moods and places in one calm place.' },
          { icon: Lock, color: '#E8D48C', title: 'Private by default', desc: 'Your journal is yours. No public feed, no ads, no selling data.' },
          { icon: Compass, color: '#C4B5E0', title: 'Gently playful', desc: 'Memory islands, mood flowers, streaks and time capsules keep it joyful.' },
        ].map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="card p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ backgroundColor: f.color + '1c' }}>
                <Icon size={20} style={{ color: f.color }} />
              </span>
              <p className="mt-3 text-sm font-semibold text-cream">{f.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{f.desc}</p>
            </div>
          );
        })}
      </div>

      <LegalSection title="Our story">
        <p>
          lilidaya started with a simple frustration: journaling apps either feel like sterile
          note-taking tools or like social networks in disguise. We wanted something that felt like a
          favourite notebook — soft, personal, and a little magical — with the reliability of modern
          software so memories are never lost when a phone changes.
        </p>
        <p>
          The name says it all: this is your life, kept just for you. Every design decision starts
          from a question — does this help someone capture a moment they'll treasure, without
          demanding attention they'd rather spend living?
        </p>
      </LegalSection>

      <LegalSection title="What you can do today">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {[
            { icon: Sparkles, text: 'Write 9 kinds of memories: diary, quick thoughts, dreams, gratitude, ideas and more.' },
            { icon: Camera, text: 'Attach photos, videos and voice notes to any entry.' },
            { icon: Mic, text: 'Record a voice journal in a tap and keep it alongside your writing.' },
            { icon: Lock, text: 'Seal a memory in a time capsule and reopen it on a future date.' },
            { icon: Heart, text: 'Track moods, grow your mood garden, and keep daily streaks.' },
            { icon: Compass, text: 'Rediscover memories on a map and via “On this day”.' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.text} className="flex items-start gap-2.5 rounded-2xl border border-white/[0.06] bg-ink-card px-4 py-3 text-sm text-muted">
                <Icon size={15} className="mt-1 shrink-0 text-sakura" />
                {item.text}
              </div>
            );
          })}
        </div>
      </LegalSection>

      <LegalSection title="Our principles">
        <ul className="space-y-2">
          {[
            'Privacy first: no ads, no data sales, private journals by default.',
            'Timeless design over hype: warm colours, serif accents, and quiet motion.',
            'Own your data: easy deletion, clear policies, no dark patterns.',
            'Small and honest: a focused product that does journaling well.',
          ].map((p) => (
            <li key={p} className="flex items-start gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sakura" />
              {p}
            </li>
          ))}
        </ul>
      </LegalSection>

      <LegalSection title="Get in touch">
        <p>
          We read every message. Feedback, feature ideas, or a bug? Email{' '}
          <a className="text-sakura hover:underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>
          .
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/marketing" className="btn-secondary h-10 px-4 text-sm">
            Press & marketing kit
          </Link>
          <Link to="/login" className="btn-primary h-10 px-4 text-sm">
            Start journaling <ArrowRight size={15} />
          </Link>
        </div>
      </LegalSection>
    </PageShell>
  );
}
