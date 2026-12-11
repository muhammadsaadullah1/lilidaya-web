import { Link } from 'react-router-dom';
import PageShell, { LegalSection, LegalList } from './legal/PageShell';
import { SITE } from '../config/site';

export default function DataCollectionPage() {
  return (
    <PageShell
      title="Data we collect"
      subtitle="A plain-English inventory of every category of data lilidaya processes, why we need it, and how long we keep it."
      updated={SITE.effectiveDate}
    >
      <LegalSection title="At a glance">
        <div className="overflow-hidden rounded-2xl border border-white/[0.06]">
          <table className="w-full text-left text-xs">
            <thead className="bg-ink-cardAlt text-[10px] uppercase tracking-wider text-faint">
              <tr>
                <th className="px-4 py-3 font-bold">Data</th>
                <th className="px-4 py-3 font-bold">Why</th>
                <th className="px-4 py-3 font-bold">Required?</th>
                <th className="px-4 py-3 font-bold">Retention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05] bg-ink-card">
              {[
                ['Email address', 'Sign-in and account recovery', 'Yes', 'Until account deletion'],
                ['Journal text & metadata', 'Provides your journal', 'No (you choose what to write)', 'Until deleted'],
                ['Photos, video, voice notes', 'Media memories', 'No', 'Until deleted'],
                ['Mood entries', 'Mood garden & streaks', 'No', 'Until deleted'],
                ['Tags & people', 'Organising memories', 'No', 'Until deleted'],
                ['Location (lat/lng + place name)', 'Map & nearby memories', 'No — opt-in per memory', 'Until deleted'],
                ['Friends & requests', 'Social features', 'No', 'Until account deletion'],
                ['Friendships / notifications', 'Sharing invitations & alerts', 'No', 'Until account deletion'],
                ['Reminder time preferences', 'Reminders you enable', 'No', 'Until account deletion'],
                ['Session token (browser local storage)', 'Keeps you signed in', 'Yes (technical)', 'Until sign-out/expiry'],
              ].map((row) => (
                <tr key={row[0]}>
                  <td className="px-4 py-2.5 font-semibold text-cream">{row[0]}</td>
                  <td className="px-4 py-2.5 text-muted">{row[1]}</td>
                  <td className="px-4 py-2.5 text-muted">{row[2]}</td>
                  <td className="px-4 py-2.5 text-muted">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LegalSection>

      <LegalSection title="What we never collect">
        <LegalList
          items={[
            'Passwords — sign-in is passwordless with a 6-digit email code.',
            'Precise location in the background. Location is only read when you explicitly add it, and the app does not track you between sessions.',
            'Contacts, SMS, or call logs.',
            'Advertising identifiers or cross-site behavioural profiles.',
            'Payment card details — store purchases are handled by Apple/Google.',
          ]}
        />
      </LegalSection>

      <LegalSection title="Where data is stored">
        <p>
          Your account, journal and media are stored in Supabase (managed PostgreSQL and object
          storage). Media files are served via public URLs on Supabase Storage so they can be shown
          in your journal. These URLs are unguessable, but should be treated as shareable — do not
          upload content you would not want exposed if you shared a link. Access to rows is protected
          by row-level security so only your account can read your entries.
        </p>
      </LegalSection>

      <LegalSection title="Third parties that receive data">
        <LegalList
          items={[
            'Supabase — hosting, auth, storage, realtime.',
            'Email delivery provider configured in Supabase — delivers sign-in codes.',
            'OpenStreetMap Nominatim — receives coordinates when you ask to name a location.',
            'CARTO / OpenStreetMap — receives map-view requests to render maps.',
            'Google Fonts — receives font requests from the website.',
          ]}
        />
      </LegalSection>

      <LegalSection title="Your controls">
        <LegalList
          items={[
            'Edit or delete any memory individually.',
            'Remove tags, people, albums and friends.',
            'Turn off optional location and notification features.',
            'Delete your entire account and data at any time.',
          ]}
        />
        <p>
          Delete everything at{' '}
          <Link to="/delete-account" className="text-sakura hover:underline">
            /delete-account
          </Link>
          , or email{' '}
          <a className="text-sakura hover:underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Backups and deletion timing">
        <p>
          Deletions happen immediately for active data. Encrypted backups roll off within 30 days.
          Notifications and friend records are deleted with your account.
        </p>
      </LegalSection>
    </PageShell>
  );
}
