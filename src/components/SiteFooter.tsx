import { Link } from 'react-router-dom';
import { Heart, ShieldCheck } from 'lucide-react';
import { SITE } from '../config/site';

const GROUPS = [
  {
    title: 'Product',
    links: [
      { label: 'Home', to: '/' },
      { label: 'Features & marketing', to: '/marketing' },
      { label: 'About us', to: '/about' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', to: '/privacy' },
      { label: 'Terms & EULA', to: '/terms' },
      { label: 'Data we collect', to: '/data-we-collect' },
      { label: 'Age & sustainability', to: '/age-sustainability' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Delete account', to: '/delete-account' },
      { label: 'Admin panel', to: '/admin' },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.05] bg-ink/40">
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-xl">🌸</span>
              <span className="font-serif text-lg italic text-cream">{SITE.name}</span>
            </Link>
            <p className="mt-3 max-w-[220px] text-xs leading-relaxed text-faint">{SITE.tagline}</p>
            <a
              href={`mailto:${SITE.supportEmail}`}
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-cream"
            >
              <Heart size={12} /> {SITE.supportEmail}
            </a>
          </div>

          {GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.16em] text-faint">
                {group.title}
              </p>
              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-xs text-muted transition hover:text-cream">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.05] pt-6 sm:flex-row">
          <p className="text-[11px] text-faint">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <p className="flex items-center gap-1.5 text-[11px] text-faint">
            <ShieldCheck size={12} /> Your data stays yours. Made with 🌸 for the moments that matter.
          </p>
        </div>
      </div>
    </footer>
  );
}
