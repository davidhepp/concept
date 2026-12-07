import type { Metadata } from "next";
import Link from "next/link";
import { PolicySection } from "@/components/legal/policy-section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Rules for using Concept and its Discord-connected community tools.",
};

export default function TermsPage() {
  return (
    <article className="space-y-9">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Terms of Service
        </h1>
        <p className="text-xs text-muted-foreground">
          Effective and last updated: {site.policyDate}
        </p>
      </header>
      <PolicySection title="1. Operator and scope">
        <p>
          Concept is operated by {site.operator}, {site.country}. Contact{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> for
          service, moderation, or account questions. These terms apply to the
          website and its community tools. Our{" "}
          <Link href="/privacy">Privacy Policy</Link> explains personal-data
          processing.
        </p>
        <p>
          By choosing to continue with Discord after being shown these terms,
          you agree to these terms for your use of Concept. If you do not agree,
          do not sign in or use the account-based tools. Mandatory legal rights
          remain unaffected.
        </p>
      </PolicySection>
      <PolicySection title="2. Discord sign-in and eligibility">
        <p>
          You must meet Discord&apos;s applicable minimum-age rules and obtain
          parental permission where legally required. Use only a Discord account
          you are entitled to use, and keep it secure. Tell us if you believe
          someone has accessed your Concept account without permission.
        </p>
        <p>
          Discord authenticates you; Concept does not ask for your Discord
          password. Discord&apos;s own{" "}
          <a href="https://discord.com/terms" rel="noreferrer" target="_blank">
            Terms of Service
          </a>{" "}
          and{" "}
          <a
            href="https://discord.com/guidelines"
            rel="noreferrer"
            target="_blank"
          >
            Community Guidelines
          </a>{" "}
          also apply to your use of Discord. Concept is an independent
          application and is not operated, sponsored, or endorsed by Discord.
        </p>
      </PolicySection>
      <PolicySection title="3. Content and shared editing">
        <p>
          You retain the rights you hold in content you upload. You grant the
          operator a non-exclusive permission to store, resize, display, and
          deliver that content only as needed to provide and protect Concept and
          the sharing/collaboration features you choose. This does not transfer
          ownership of your content.
        </p>
        <p>
          Upload only material you own or have permission or another lawful
          basis to use. Tierlists and uploaded images are public, so do not
          upload private, confidential, or unlawfully obtained information.
        </p>
        <p>
          Tierlist owners can approve or revoke edit access. Approved editors
          can change shared boards; administrators can manage users, access, and
          content across the service. Shared changes may be merged on save, and
          conflicting edits may need to be resolved before saving. Keep your own
          copy of anything important.
        </p>
        <p>
          You can remove your owned tierlists or request account deletion
          through the contact above. The Privacy Policy explains deletion,
          shared contributions, and limits relating to external copies and
          provider backups.
        </p>
      </PolicySection>
      <PolicySection title="4. Acceptable use">
        <p>
          Do not use Concept to publish unlawful material, violate
          intellectual-property or privacy rights, harass or threaten people,
          exploit children, distribute malware, spam, or impersonate others. Do
          not bypass permissions, compromise accounts, interfere with
          availability, or collect Discord API data for unauthorized purposes.
        </p>
        <p>
          Do not use the application to evade Discord&apos;s rules or the
          applicable rules of a community where you use its integrations. Report
          abuse, security concerns, or content-rights complaints to{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>,
          including enough information to locate the relevant content.
        </p>
      </PolicySection>
      <PolicySection title="5. Bot integrations">
        <p>
          Concept provides Discord sign-in and a community voice-activity bot.
          The bot tracks time connected to voice and stage channels, including
          muted, deafened, and AFK time, and supplies a ranking to signed-in
          website users. It does not record audio or measure speaking time.
          Tracking starts when the bot connects; historical and uninterrupted
          tracking are not guaranteed.
        </p>
        <p>
          An authorized person must approve bot installation and the requested
          permissions and inform their community about voice tracking and the
          Privacy Policy. Users
          and server administrators remain responsible for granting only
          permissions they are entitled to grant and can remove a bot or revoke
          authorization through Discord. Signing out or revoking website OAuth
          does not stop server-side observations; contact the operator for
          activity-data deletion or an objection to processing. Do not use
          rankings as a measure of attention or for decisions about employment,
          benefits, or other unrelated eligibility. We will update these terms
          and the Privacy Policy before introducing additional processing.
        </p>
      </PolicySection>
      <PolicySection title="6. Moderation and account restrictions">
        <p>
          We may remove content or restrict access where reasonably necessary to
          address a breach of these terms, unlawful content, security threats,
          or legal obligations. Where appropriate and legally required, we will
          provide reasons and a way to challenge a decision. Contact the
          operator if you believe a moderation decision was mistaken.
        </p>
        <p>
          Urgent security or legal issues may require immediate action.
          Administrators can revoke sessions, remove editing rights, ban
          accounts, or delete accounts and associated content. We will handle
          personal-data requests independently of whether an account is
          restricted.
        </p>
      </PolicySection>
      <PolicySection title="7. Availability and responsibility">
        <p>
          Concept is currently provided as a free community service. We may
          maintain, change, or discontinue features, taking applicable notice
          and legal obligations into account. Availability can depend on
          Discord, Vercel, Neon, and other necessary infrastructure;
          uninterrupted service and permanent storage are not guaranteed.
        </p>
        <p>
          Nothing in these terms excludes liability for intent, gross
          negligence, harm to life, body, or health, or any liability that
          cannot lawfully be limited. For ordinary negligence, liability is
          limited to breach of essential contractual duties and the foreseeable
          damage typical of the service, to the extent permitted by applicable
          law. Mandatory consumer rights remain unaffected.
        </p>
      </PolicySection>
      <PolicySection title="8. Changes, law, and contact">
        <p>
          We may update these terms for legal, security, or service changes.
          Material changes will be brought to your attention appropriately;
          where your agreement is required, we will request it. Changes do not
          retrospectively remove accrued rights.
        </p>
        <p>
          German law applies, without depriving consumers of mandatory
          protections available in their country of habitual residence.
          Statutory jurisdiction and dispute-resolution rights remain
          unaffected. Contact{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> if a
          problem arises so we can try to resolve it.
        </p>
      </PolicySection>
    </article>
  );
}
