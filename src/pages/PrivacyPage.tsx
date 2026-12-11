import { Link } from 'react-router-dom';
import PageShell, { LegalSection, LegalList } from './legal/PageShell';
import { SITE } from '../config/site';

export default function PrivacyPage() {
  return (
    <PageShell
      title="Privacy policy"
      subtitle="We built lilidaya to be a quiet, safe home for your memories. This policy explains exactly what we collect, why, and the control you have over it."
      updated={SITE.effectiveDate}
    >
      <LegalSection title="1. Who we are">
        <p>
          lilidaya (“we”, “us”, “our”) is a personal journaling and memory-keeping application
          available on iOS, Android and the web. This policy applies to the app, the website, and any
          related services (together, the “Service”). For privacy questions, contact{' '}
          <a className="text-sakura hover:underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="2. Information we collect">
        <LegalList
          items={[
            'Account information: your email address and an internal user ID. We never ask for a password — sign-in uses a one-time code sent to your email.',
            'Content you create: journal entries, titles, text, moods, tags, people you mention, photos, videos, voice notes, and time capsules.',
            'Optional location: if you choose to tag a memory with a place, we store the coordinates and a place name. Location is always optional and only added when you tap “Location”.',
            'Social features: friend requests, friendships, and notifications.',
            'Preferences: reminder settings and other choices you make in Settings.',
            'Technical data: session tokens and basic device/browser information needed to keep you signed in and the Service secure.',
          ]}
        />
        <p>
          We do not sell your data. We do not use advertising trackers, cross-site cookies, or
          third-party behavioural advertising in the Service.
        </p>
      </LegalSection>

      <LegalSection title="3. How we use your information">
        <LegalList
          items={[
            'To provide the journaling features you use — saving, syncing, and displaying your memories across your devices.',
            'To authenticate you and keep your account secure.',
            'To power optional features such as maps, distance-sorted memories, friends, and reminders.',
            'To respond to support requests and legal obligations.',
            'To improve reliability and fix bugs (using aggregated, non-content diagnostics where possible).',
          ]}
        />
      </LegalSection>

      <LegalSection title="4. Legal bases (EEA/UK)">
        <p>
          Where the GDPR applies, we rely on: performance of a contract (providing the Service),
          legitimate interests (security, reliability, and improving the Service), consent (optional
          location and notifications, which you can withdraw anytime), and legal obligation where
          applicable.
        </p>
      </LegalSection>

      <LegalSection title="5. Storage, security and retention">
        <p>
          Data is stored using Supabase (PostgreSQL database and object storage) with
          industry-standard encryption in transit. Access is protected by row-level security so that
          your memories are only readable by your account. We retain your content for as long as your
          account exists. When you delete your account, your content is deleted; residual backups are
          purged on a rolling basis within 30 days.
        </p>
      </LegalSection>

      <LegalSection title="6. Sharing and sub-processors">
        <LegalList
          items={[
            'Supabase — database, authentication, file storage, and realtime updates.',
            'Email delivery providers used by Supabase Auth to deliver your sign-in code.',
            'OpenStreetMap / Nominatim — converting coordinates into a readable place name when you add a location.',
            'CARTO / OpenStreetMap — map tiles used to display memories on the map (which necessarily receive map view requests).',
            'Google Fonts — serving website fonts.',
          ]}
        />
        <p>
          These providers process data only as needed to deliver their service. We may also disclose
          data if required by law and only to the extent required.
        </p>
      </LegalSection>

      <LegalSection title="7. Your rights and choices">
        <LegalList
          items={[
            'Access and export the content in your journal by viewing it in the app.',
            'Correct your account information.',
            'Delete your account and its contents at any time via Profile → Delete account, or at /delete-account.',
            'Disable location and notifications in your device or browser settings.',
            'Contact us to exercise data protection rights (access, deletion, portability, restriction, objection).',
          ]}
        />
        <p>
          You can delete your account directly at{' '}
          <Link to="/delete-account" className="text-sakura hover:underline">
            /delete-account
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="8. Children">
        <p>
          The Service is not directed at children under 13 (or under the minimum age in your
          country). We do not knowingly collect personal information from children. If you believe a
          child has provided us data, contact us and we will delete it. See our{' '}
          <Link to="/age-sustainability" className="text-sakura hover:underline">
            Age &amp; sustainability
          </Link>{' '}
          page for details.
        </p>
      </LegalSection>

      <LegalSection title="9. Cookies and local storage">
        <p>
          We use browser local storage strictly to keep you signed in (session tokens) and to remember
          small preferences. We do not use advertising cookies or third-party analytics cookies. See{' '}
          <Link to="/data-we-collect" className="text-sakura hover:underline">
            Data we collect
          </Link>{' '}
          for the full list.
        </p>
      </LegalSection>

      <LegalSection title="10. International transfers">
        <p>
          Our infrastructure may process data in regions outside your country (for example, our
          database region in Asia Pacific). Where required, we rely on appropriate safeguards such as
          standard contractual clauses offered by our processors.
        </p>
      </LegalSection>

      <LegalSection title="11. Changes to this policy">
        <p>
          We may update this policy from time to time. Material changes will be announced in the
          Service. Continuing to use the Service after an update means you accept the revised policy.
        </p>
      </LegalSection>

      <LegalSection title="12. Contact">
        <p>
          Questions or requests:{' '}
          <a className="text-sakura hover:underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>
          . We aim to respond within 30 days.
        </p>
      </LegalSection>
    </PageShell>
  );
}
