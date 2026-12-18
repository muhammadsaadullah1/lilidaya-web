export const SITE_URL = 'https://lilidaya.com';

export interface PageMeta {
  title: string;
  description: string;
  indexable: boolean;
}

export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: 'What is lilidaya?',
    a: 'lilidaya is a private journal app for iOS, Android and the web. Use it as a daily diary, a memory keeper for photos and voice notes, a mood tracker, and a place to seal time capsules.',
  },
  {
    q: 'Is lilidaya free to use?',
    a: 'Yes. lilidaya is free to start with the core journaling features. lilidaya Premium unlocks unlimited entries, all nine memory types, time capsules and priority support.',
  },
  {
    q: 'Is my journal private?',
    a: 'Your entries are private by default. There is no public feed, no advertising and no selling of your data. Location is only added when you choose, and you can delete your account at any time.',
  },
  {
    q: 'Does lilidaya work on iPhone, Android and the web?',
    a: 'Yes — your memories sync across the mobile app and the web app at lilidaya.com, so you can write on any device.',
  },
];

const HOME: PageMeta = {
  title: 'lilidaya — Private Journal App, Diary & Memory Keeper',
  description:
    'lilidaya is a private journal app for iOS, Android and the web. Write diary entries, add photos and voice notes, track your mood, and seal time capsules.',
  indexable: true,
};

const EXACT: Record<string, PageMeta> = {
  '/': HOME,
  '/about': {
    title: 'About lilidaya — A Private Journal & Memory App',
    description:
      'Learn the story and principles behind lilidaya: a calm, private journaling app for diary entries, photos, voice notes, moods and time capsules.',
    indexable: true,
  },
  '/marketing': {
    title: 'Press & Marketing Kit — lilidaya Journal App',
    description:
      'Brand essentials, boilerplate copy, feature highlights and press contact for lilidaya — the private journal app for memories, moods and time capsules.',
    indexable: true,
  },
  '/privacy': {
    title: 'Privacy Policy — lilidaya',
    description:
      'How lilidaya collects, uses and protects your data. Your journal is private by default — no ads, no data selling, and full deletion controls.',
    indexable: true,
  },
  '/terms': {
    title: 'Terms of Service & EULA — lilidaya',
    description:
      'The terms of service and end user license agreement for lilidaya, covering your account, content ownership, subscriptions and acceptable use.',
    indexable: true,
  },
  '/data-we-collect': {
    title: 'Data We Collect — lilidaya',
    description:
      'A plain-English inventory of the data lilidaya processes: account email, journal content, optional location, media, friends and preferences.',
    indexable: true,
  },
  '/age-sustainability': {
    title: 'Age & Sustainability — lilidaya',
    description:
      'lilidaya age ratings, child safety commitments and our sustainability approach for a lighter-footprint journaling app.',
    indexable: true,
  },
  '/delete-account': {
    title: 'Delete Your Account — lilidaya',
    description:
      'Permanently delete your lilidaya account and all journal content from the mobile app or website, verified by a one-time email code.',
    indexable: true,
  },
  '/login': {
    title: 'Sign In — lilidaya',
    description:
      'Sign in or create your lilidaya account with a one-time email code. No password needed.',
    indexable: false,
  },
  '/verify': {
    title: 'Verify Your Email — lilidaya',
    description: 'Enter the 6-digit code sent to your email to finish signing in to lilidaya.',
    indexable: false,
  },
  '/upgrade': {
    title: 'lilidaya Premium',
    description: 'Unlock unlimited memories and every lilidaya feature.',
    indexable: false,
  },
  '/home': { title: 'Home — lilidaya', description: 'Your private lilidaya journal.', indexable: false },
  '/entries': { title: 'Entries — lilidaya', description: 'Your memories on a timeline, map and calendar.', indexable: false },
  '/write': { title: 'New Memory — lilidaya', description: 'Write a new memory in lilidaya.', indexable: false },
  '/memories': { title: 'All Memories — lilidaya', description: 'Browse all your lilidaya memories.', indexable: false },
  '/capsules': { title: 'Time Capsules — lilidaya', description: 'Sealed memories waiting to be opened.', indexable: false },
  '/discover': { title: 'Discover — lilidaya', description: 'Nearby memories and journaling inspiration.', indexable: false },
  '/friends': { title: 'Friends — lilidaya', description: 'People you keep close on lilidaya.', indexable: false },
  '/profile': { title: 'Profile — lilidaya', description: 'Your lilidaya profile and stats.', indexable: false },
  '/settings': { title: 'Settings — lilidaya', description: 'Reminders, legal and app preferences.', indexable: false },
  '/notifications': { title: 'Notifications — lilidaya', description: 'Your lilidaya notifications.', indexable: false },
  '/admin': { title: 'Admin — lilidaya', description: 'Platform administration.', indexable: false },
};

const PRIVATE_FALLBACK: PageMeta = {
  title: 'lilidaya',
  description: 'A private journal app for your memories.',
  indexable: false,
};

export function resolveMeta(pathname: string): PageMeta {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  if (EXACT[clean]) return EXACT[clean];
  if (clean.startsWith('/memory/')) {
    return { title: 'Memory — lilidaya', description: 'A memory from your lilidaya journal.', indexable: false };
  }
  if (clean.startsWith('/write/')) {
    return { title: 'New Memory — lilidaya', description: 'Write a new memory in lilidaya.', indexable: false };
  }
  return { title: 'Page not found — lilidaya', description: 'The page you are looking for does not exist.', indexable: false };
}

export function buildHomeJsonLd() {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'lilidaya',
      url: SITE_URL,
      description: HOME.description,
      inLanguage: 'en',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: 'lilidaya',
      operatingSystem: 'iOS, Android, Web',
      applicationCategory: 'LifestyleApplication',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: HOME.description,
      url: SITE_URL,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];
}
