import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import SiteFooter from '../../components/SiteFooter';

export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold text-cream">{title}</h2>
      <div className="space-y-3 text-sm leading-7 text-muted">{children}</div>
    </section>
  );
}

export function LegalList({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default function PageShell({
  title,
  subtitle,
  updated,
  children,
  backTo = '/',
}: {
  title: string;
  subtitle?: string;
  updated?: string;
  children: React.ReactNode;
  backTo?: string;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[380px] w-[720px] -translate-x-1/2 rounded-full bg-sakura/[0.08] blur-[120px]" />

      <header className="relative mx-auto flex w-full max-w-4xl items-center justify-between px-5 py-6 sm:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="text-xl">🌸</span>
          <span className="font-serif text-lg italic text-cream">lilidaya</span>
        </Link>
        <div className="flex items-center gap-1.5">
          <Link to={backTo} className="btn-ghost text-xs">
            <ArrowLeft size={14} /> Back
          </Link>
          <Link to="/login" className="btn-secondary h-9 px-4 text-xs">
            Sign in
          </Link>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-4xl px-5 pb-16 sm:px-8">
        <div className="mb-10 border-b border-white/[0.06] pb-8">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-sakura">
            lilidaya · legal & company
          </p>
          <h1 className="font-serif text-4xl italic leading-tight text-cream sm:text-5xl">{title}</h1>
          {subtitle && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{subtitle}</p>}
          {updated && <p className="mt-3 text-xs text-faint">Last updated: {updated}</p>}
        </div>

        <div className="space-y-9">{children}</div>
      </main>

      <SiteFooter />
    </div>
  );
}
