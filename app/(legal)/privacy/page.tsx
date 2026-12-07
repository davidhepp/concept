import type { Metadata } from "next";
import Link from "next/link";
import { PolicySection } from "@/components/legal/policy-section";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Concept handles account information, Discord sign-in, and user content.",
};

export default function PrivacyPage() {
  return (
    <article className="space-y-9">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-xs text-muted-foreground">
          Effective and last updated: {site.policyDate}
        </p>
      </header>
      <PolicySection title="1. Who is responsible">
        <p>
          Concept is operated by {site.operator}, based in {site.country}, who
          is responsible for the personal data described here. Contact{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> about
          privacy, account deletion, or other data requests.
        </p>
        <p>
          This policy covers the Concept website, its community tools, and its
          Discord sign-in integration. The{" "}
          <Link href="/terms">Terms of Service</Link> explain the rules for
          using Concept.
        </p>
      </PolicySection>
      <PolicySection title="2. Information we handle">
        <ul>
          <li>
            <strong className="text-foreground">
              Discord account information:
            </strong>{" "}
            your Discord user ID, display name, avatar, email address, and email
            verification status supplied during sign-in. The current OAuth
            scopes are <code>identify</code> and <code>email</code>. Concept
            does not receive your Discord password.
          </li>
          <li>
            <strong className="text-foreground">
              Connection and session data:
            </strong>{" "}
            account-link records, OAuth access or refresh tokens and their
            expiry where supplied, session identifiers, sign-in dates, IP
            addresses, and browser/user-agent information. Provider tokens are
            handled on the server and are not displayed publicly.
          </li>
          <li>
            <strong className="text-foreground">
              Content and collaboration:
            </strong>{" "}
            uploaded images, tierlist titles and descriptions, rankings,
            timestamps, authorship, and edit-access requests and decisions.
          </li>
          <li>
            <strong className="text-foreground">
              Administration and support:
            </strong>{" "}
            account roles, bans and reasons, session revocation, and information
            you provide when contacting the operator.
          </li>
          <li>
            <strong className="text-foreground">Discord voice activity:</strong>{" "}
            for members using voice or stage channels in the connected community
            server, Discord user and server IDs, display names, avatars, channel
            IDs and names, connection and departure times, and confirmed time
            connected. Bot accounts are excluded. This includes members who have
            not created a website account. We do not record audio or infer who is
            speaking, and do not read message content or direct messages.
          </li>
          <li>
            <strong className="text-foreground">Technical requests:</strong>{" "}
            hosting and security providers may process request URLs, IP
            addresses, device information, timestamps, and error or security
            logs when delivering and protecting the site.
          </li>
        </ul>
      </PolicySection>
      <PolicySection title="3. Purposes and legal bases">
        <p>
          We use account and content data to authenticate you, provide the tools
          you request, save your work, and manage collaboration. Where the GDPR
          applies, this processing is necessary to provide the service under
          Article 6(1)(b).
        </p>
        <p>
          We process appropriate technical and moderation information to protect
          accounts, prevent abuse, investigate errors, and maintain
          availability, based on legitimate interests under Article 6(1)(f),
          balanced against your rights. Legal obligations may require processing
          under Article 6(1)(c). Where an optional feature requires consent, we
          will request it separately; consent can be withdrawn for future
          processing.
        </p>
        <p>
          Voice connection information is used to provide the community activity
          overview and member ranking, based on the operator&apos;s legitimate
          interest in providing community participation statistics under Article
          6(1)(f), balanced against members&apos; privacy rights. You can contact
          us to object to this processing or request deletion. Voice time shows
          connection duration, including time muted, deafened, or in an AFK
          channel; it is not a measure of speaking or attention.
        </p>
        <p>
          We do not sell personal data or use Discord API data for advertising,
          profiling unrelated to Concept, or training AI models.
        </p>
      </PolicySection>
      <PolicySection title="4. Public content and access">
        <p>
          Tierlists, their author display names, and uploaded images are public.
          Image URLs can be accessible even before a board is saved. Do not
          upload confidential information or another person&apos;s personal data
          without a lawful basis.
        </p>
        <p>
          Approved editors can change shared tierlists. Owners and
          administrators manage access, and administrators can edit or remove
          content. Account emails, Discord connection details, and moderation
          information are not shown on public tierlist cards; authorized
          administrators can access account information for operating and
          protecting the service.
        </p>
        <p>
          Voice rankings, display names, avatars, and aggregate durations are
          visible to signed-in Concept users. Discord IDs match tracked members
          to their website accounts; matching does not depend on names. Individual
          session timestamps and channel names are not displayed in the overview.
        </p>
        <p>
          Public content can be copied by visitors or retained by external
          caches. Removing it from Concept cannot remove copies independently
          held by others.
        </p>
      </PolicySection>
      <PolicySection title="5. Discord sign-in and voice tracking">
        <p>
          Concept uses Discord OAuth for website sign-in and a separate bot to
          observe voice-channel connections in the associated community server.
          The bot requests guild and voice-state events. It does not request
          privileged presence, member-list, or message-content intents. Voice
          tracking begins when the bot connects; it cannot retrieve earlier
          activity and may miss time during outages.
        </p>
        <p>
          An authorized server administrator installs the bot and controls its
          access to channels. Signing in does not install the bot, grant server
          permissions, or enable audio recording. Server administrators can
          stop collection by removing the bot or its access to voice channels.
        </p>
        <p>
          You can revoke Concept&apos;s OAuth authorization in Discord&apos;s
          Authorized Apps settings. Revoking authorization does not by itself
          delete the existing Concept account or terminate an existing Concept
          session; log out and contact us if you also want the stored account
          removed. Discord processes information under its{" "}
          <a
            href="https://discord.com/privacy"
            rel="noreferrer"
            target="_blank"
          >
            Privacy Policy
          </a>
          .
        </p>
      </PolicySection>
      <PolicySection title="6. Hosting, providers, and transfers">
        <p>
          The website runs on{" "}
          <a
            href="https://vercel.com/legal/privacy-notice"
            rel="noreferrer"
            target="_blank"
          >
            Vercel
          </a>
          , which delivers requests and provides hosting and technical/security
          logging. Account records, sessions, and tool content are stored in a
          PostgreSQL database hosted by{" "}
          <a
            href="https://neon.com/privacy-policy"
            rel="noreferrer"
            target="_blank"
          >
            Neon
          </a>
          . Discord supplies authentication, profile, and voice-state information.
          The voice tracker runs on a separate server controlled by the operator
          and sends its activity records to the same Neon database.
        </p>
        <p>
          These providers process information needed to deliver their services.
          Processing may take place outside the European Economic Area,
          including in the United States, subject to applicable data-protection
          requirements and the providers&apos; contractual safeguards and
          transfer mechanisms.
        </p>
        <p>
          We may disclose information when legally required or where necessary
          and proportionate to address abuse, protect rights, or resolve a
          security incident. We do not make OAuth credentials available to other
          users.
        </p>
      </PolicySection>
      <PolicySection title="7. Cookies and security">
        <p>
          Concept uses authentication and OAuth-state cookies to keep you signed
          in and protect the login flow. Sessions normally expire after seven
          days unless renewed through continued use. A sidebar preference cookie
          can remember whether you collapsed the sidebar for up to seven days.
          You can delete cookies in your browser; removing sign-in cookies signs
          you out on that browser.
        </p>
        <p>
          We restrict account-management functions to authorized users and apply
          server-side permission checks. Infrastructure logs may be used for
          diagnostics and abuse prevention. No online service can guarantee
          absolute security.
        </p>
      </PolicySection>
      <PolicySection title="8. Retention and deletion">
        <p>
          We retain account information while your account is in use, and
          content until it is removed or no longer needed for the service. We
          delete Discord API data when it is no longer needed for the stated
          functionality, when you request deletion, or when required by Discord
          or applicable law.
        </p>
        <p>
          Owners and administrators can delete tierlists, including their stored
          images. Account deletion removes the account, linked authentication
          records, sessions, edit-access records, and owned tierlists and
          images. Contributions to someone else&apos;s shared board may remain
          part of that board; include links in your request if specific content
          or personal information also needs removal.
        </p>
        <p>
          Closed voice sessions are retained for up to 90 days and deleted by
          the running tracker, together with profiles that no longer have
          sessions. The overview covers the last 30 days. If the tracker is
          stopped, scheduled deletion resumes when it starts again. Voice
          records are separate from website accounts: deleting an account or
          revoking OAuth alone does not delete these records or stop observation
          in the server. Contact us with your Discord user ID to request removal
          or object to future collection.
        </p>
        <p>
          Contact{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> to
          request account/data deletion or correction. Include your Discord user
          ID so we can identify the account. We may ask for proportionate proof
          of ownership, but never your Discord password or OAuth tokens.
        </p>
        <p>
          Provider backups, cached content, or security records may remain
          temporarily under the relevant provider&apos;s retention settings or
          where a legal obligation requires retention. Such retained copies are
          not used to restore an account you have asked us to delete, except
          where legally required.
        </p>
      </PolicySection>
      <PolicySection title="9. Your rights">
        <p>
          Depending on applicable law, you can request access, correction,
          deletion, a portable copy of your information, restriction of
          processing, or object to processing based on legitimate interests.
          Where processing relies on consent, you can withdraw it without
          affecting earlier lawful processing.
        </p>
        <p>
          We handle GDPR requests within the applicable statutory time limits,
          normally one month, subject to permitted extensions and exceptions.
          You may complain to a competent data-protection supervisory authority,
          including the authority where you live or work. These rights can have
          legal limitations.
        </p>
        <p>
          The service is intended for people who meet Discord&apos;s applicable
          minimum-age requirements. If you believe an ineligible child has
          provided personal data, contact us.
        </p>
      </PolicySection>
      <PolicySection title="10. Policy changes">
        <p>
          We will update the date above when this policy changes and provide
          appropriate notice for material changes, including new kinds of
          Discord or bot data processing. You can always contact{" "}
          <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a> for
          the current policy or help exercising your rights.
        </p>
      </PolicySection>
    </article>
  );
}
