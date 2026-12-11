import { Link } from 'react-router-dom';
import PageShell, { LegalSection, LegalList } from './legal/PageShell';
import { SITE } from '../config/site';

export default function TermsPage() {
  return (
    <PageShell
      title="Terms of service & EULA"
      subtitle="Please read these Terms carefully. By creating an account or using lilidaya, you agree to this End User License Agreement and the Terms of Service below."
      updated={SITE.effectiveDate}
    >
      <LegalSection title="1. Acceptance of terms">
        <p>
          These Terms of Service and End User License Agreement (“Terms”, “EULA”) form a binding
          agreement between you and lilidaya (“we”, “us”). By signing in, creating an account, or
          using the Service, you confirm that you have read, understood, and agree to be bound by
          these Terms and our{' '}
          <Link to="/privacy" className="text-sakura hover:underline">
            Privacy Policy
          </Link>
          . If you do not agree, do not use the Service.
        </p>
      </LegalSection>

      <LegalSection title="2. Eligibility">
        <p>
          You must be at least 13 years old (or the minimum age required in your country) to create an
          account. If you are a minor, you represent that a parent or legal guardian has reviewed and
          agreed to these Terms on your behalf.
        </p>
      </LegalSection>

      <LegalSection title="3. License (EULA)">
        <p>
          We grant you a personal, limited, non-exclusive, non-transferable, revocable license to
          install and use the lilidaya application and website for personal, non-commercial
          journaling, subject to these Terms. You may not:
        </p>
        <LegalList
          items={[
            'copy, modify, distribute, or create derivative works of the Service except as permitted by law;',
            'reverse engineer, decompile, or attempt to extract source code, except where such restriction is prohibited by law;',
            'rent, lease, sublicense, or resell access to the Service;',
            'remove or alter any proprietary notices;',
            'use the Service to build a competing product.',
          ]}
        />
      </LegalSection>

      <LegalSection title="4. Your account">
        <p>
          Accounts are protected by email one-time codes. You are responsible for maintaining access
          to your email address and for activity on your account. Notify us promptly if you suspect
          unauthorized access. We may suspend accounts that violate these Terms or endanger the
          Service or other users.
        </p>
      </LegalSection>

      <LegalSection title="5. Your content">
        <p>
          You own the memories you create. To operate the Service, you grant us a worldwide,
          non-exclusive, royalty-free license to host, store, reproduce, and display your content
          solely to provide the Service to you (for example, syncing memories and showing them to you
          on another signed-in device). You are responsible for your content and confirm you have the
          rights to upload it.
        </p>
        <p>
          Your journal is private by default. Features like friends do not publish your entries, and
          we do not use your memories for advertising.
        </p>
      </LegalSection>

      <LegalSection title="6. Acceptable use">
        <p>You agree not to use the Service to:</p>
        <LegalList
          items={[
            'create or store content that is illegal, abusive, hateful, or infringing;',
            'harass, threaten, or harm other users, including through friend features;',
            'upload malware or attempt to compromise the Service or other accounts;',
            'scrape or automate access without our written permission;',
            'violate any applicable law or regulation.',
          ]}
        />
      </LegalSection>

      <LegalSection title="7. Subscriptions and payments">
        <p>
          Some features are available under a Premium plan. Prices, billing periods, and free trials
          are shown before purchase. Mobile purchases are processed by the Apple App Store or Google
          Play and governed by their payment terms; subscriptions renew automatically unless cancelled
          at least 24 hours before the renewal period. Refunds are handled by the applicable store.
          We never store your full payment credentials.
        </p>
      </LegalSection>

      <LegalSection title="8. Third-party services">
        <p>
          The Service uses third-party infrastructure (such as Supabase for storage and
          authentication, and map/font providers) and may link to third-party sites. Their terms and
          privacy policies apply to their services.
        </p>
      </LegalSection>

      <LegalSection title="9. Availability and changes">
        <p>
          We work to keep the Service available but it is provided “as is” and “as available”. We may
          change, suspend, or discontinue features, and may update these Terms. Material changes will
          be announced in the Service. Continued use after changes constitutes acceptance.
        </p>
      </LegalSection>

      <LegalSection title="10. Termination">
        <p>
          You can stop using the Service at any time and delete your account via the app or the{' '}
          <Link to="/delete-account" className="text-sakura hover:underline">
            account deletion page
          </Link>
          . We may suspend or terminate access for violations of these Terms. On termination, the
          license granted to you ends; sections that by nature should survive (ownership, disclaimers,
          liability, indemnity) will survive.
        </p>
      </LegalSection>

      <LegalSection title="11. Disclaimers">
        <p>
          The Service is a personal journaling tool, not a medical, mental-health, or professional
          advice service. We do not warrant that the Service will be uninterrupted or error-free, nor
          that it will preserve content against all possible events. Keep copies of anything critical.
        </p>
      </LegalSection>

      <LegalSection title="12. Limitation of liability">
        <p>
          To the maximum extent permitted by law, we will not be liable for indirect, incidental,
          special, consequential, or punitive damages, or for lost profits or data, arising from your
          use of the Service. Our total liability for any claim relating to the Service will not
          exceed the greater of the amount you paid us in the 12 months before the claim or USD 50.
          Some jurisdictions do not allow certain limitations, so some of the above may not apply to
          you.
        </p>
      </LegalSection>

      <LegalSection title="13. Indemnity">
        <p>
          You agree to indemnify and hold us harmless from claims arising from your content or your
          violation of these Terms or applicable law.
        </p>
      </LegalSection>

      <LegalSection title="14. Governing law">
        <p>
          These Terms are governed by the laws applicable in the operator's country of residence,
          without regard to conflict-of-law rules. Nothing in these Terms limits mandatory consumer
          protections you may have.
        </p>
      </LegalSection>

      <LegalSection title="15. Contact">
        <p>
          Questions about these Terms:{' '}
          <a className="text-sakura hover:underline" href={`mailto:${SITE.supportEmail}`}>
            {SITE.supportEmail}
          </a>
          .
        </p>
      </LegalSection>
    </PageShell>
  );
}
