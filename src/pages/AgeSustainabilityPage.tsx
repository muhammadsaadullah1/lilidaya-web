import PageShell, { LegalSection, LegalList } from './legal/PageShell';
import { SITE } from '../config/site';

export default function AgeSustainabilityPage() {
  return (
    <PageShell
      title="Age & sustainability"
      subtitle="How lilidaya handles age suitability, child safety, and our commitment to a lighter footprint."
      updated={SITE.effectiveDate}
    >
      <LegalSection title="Age rating & suitability">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: 'App Store rating', value: '4+', note: 'No objectionable content' },
            { label: 'Google Play', value: 'Everyone', note: 'User content private by default' },
            { label: 'Account creation', value: '13+', note: 'Recommended minimum age' },
          ].map((item) => (
            <div key={item.label} className="card p-5 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-faint">{item.label}</p>
              <p className="mt-2 font-serif text-3xl italic text-sakura">{item.value}</p>
              <p className="mt-1 text-xs text-muted">{item.note}</p>
            </div>
          ))}
        </div>
        <p className="mt-2">
          lilidaya is a personal journal. Entries are private to you and are not published to a
          public feed. There are no ads, no mature content, no public profiles, and no in-app chat.
          The only social surface is friends you explicitly invite by email, which shows names and
          friend status — never journal content.
        </p>
      </LegalSection>

      <LegalSection title="Child safety">
        <LegalList
          items={[
            'The Service is not directed to children under 13 (or the minimum age in your country).',
            'We do not knowingly collect data from children. If discovered, we delete it promptly.',
            'Parents or guardians can contact us to request removal of a child’s account.',
            'No advertising or third-party tracking is present in the Service.',
          ]}
        />
        <p>
          To report a concern:{' '}
          <a className="text-sakura hover:underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Sustainability commitment">
        <p>
          Memories don't need to cost the earth. Our approach keeps the product lightweight and the
          footprint small:
        </p>
        <LegalList
          items={[
            'Digital-first by design — replacing paper journals, photo printing and physical scrapbooks with one efficient service.',
            'Data minimisation — we only store what you choose to share and avoid unnecessary telemetry.',
            'No ad-tech — no advertising trackers, real-time bidding, or data brokers in the stack.',
            'Managed infrastructure — Supabase runs on consolidated, efficiently utilised cloud hardware.',
            'Media efficiency — images and audio are stored once and served via CDN caching; the web app is code-split so you download only the pages you use.',
            'Longevity — your journal is yours to export and delete, discouraging wasteful re-uploads and duplicated storage.',
          ]}
        />
        <p>
          We review our infrastructure annually and prioritise providers that publish their own
          sustainability commitments. Questions or ideas? Write to us.
        </p>
      </LegalSection>

      <LegalSection title="Accessibility & wellbeing">
        <p>
          The web app is built responsively for phones, tablets and desktops with careful contrast,
          touch targets and reduced-motion-friendly animations. Journaling can support wellbeing, but
          lilidaya is not a medical service. If you're struggling, please reach out to a qualified
          professional or local support line.
        </p>
      </LegalSection>
    </PageShell>
  );
}
