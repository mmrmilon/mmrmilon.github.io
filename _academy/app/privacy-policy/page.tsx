export const metadata = {
  title: "Privacy Policy | Milon Engineering Academy",
  description:
    "How Milon Engineering Academy uses Google and GitHub sign-in data, stores learning progress and handles deletion requests.",
};

export default function PrivacyPolicy() {
  return (
    <>
      <header>
        <strong>Milon Engineering Academy</strong>
        <a href="/academy">Back to the academy</a>
      </header>
      <main className="policy">
        <small>MILON ENGINEERING ACADEMY</small>
        <h1>Privacy Policy</h1>
        <p>
          Md. Mizanur Rahman operates Milon Engineering Academy. This policy
          covers the academy, its sign-in service and the Forward Deployed AI
          Engineer Masterclass. You can read the course overview and this policy
          without signing in.
        </p>

        <h2>Google and GitHub account data</h2>
        <p>
          When you choose Continue with Google, the academy uses Supabase Auth
          to request basic identity information through OpenID Connect, email
          and profile permissions. Google may return your unique account
          identifier, email address, email verification status, name and profile
          picture URL. GitHub sign-in can similarly provide an account
          identifier, username, email and public profile information.
        </p>
        <p>
          Supabase stores the provider identity and returned profile metadata
          with your authentication record. The academy uses your account
          identifier to associate you with your enrollment and your email to
          show which account is signed in. Your name and picture may be included
          in that record even though the dashboard does not need them. The
          academy does not request access to Gmail messages, Drive files, Google
          contacts or private GitHub repositories.
        </p>
        <p>
          Your password stays with your sign-in provider. The sign-in service
          exchanges an authorization code for tokens and uses session
          credentials to recognize you on later visits. Signing out ends the
          session on that device.
        </p>

        <h2>Learning data</h2>
        <p>
          When you enroll, the academy records your account ID, course,
          enrollment date and access status. As you study, it saves completion
          checkboxes, assessment scores, self-ratings, study hours, personal
          notes, capstone milestones, the last week you edited and your theme.
          It stores revision numbers and update times to prevent older edits
          from replacing newer work. This information powers your dashboard and
          lets you resume on another device.
        </p>
        <p>
          Notes are private to your account in the course interface. Avoid
          entering passwords, customer information or confidential employer
          material. The academy does not send your notes or account data to AI
          models as part of the course.
        </p>

        <h2>Cookies, backups and logs</h2>
        <p>
          The academy uses essential cookies for sign-in, session renewal and
          the authorization flow. Blocking these cookies can prevent sign-in.
          The original course stored progress in browser local storage. That
          data remains on the original device and site unless you export it and
          import it into your account. Import replaces your saved progress.
          Exported JSON files include your notes and remain under your control.
        </p>
        <p>
          Hosting and authentication services may log IP addresses, browser
          information, request paths, timestamps, sign-in events and errors to
          deliver pages, diagnose problems and protect accounts.
        </p>

        <h2>Analytics, certificates and support</h2>
        <p>
          Your learning dashboard summarizes the study information you record.
          Academy administrators can see enrollment email, enrollment and last
          save dates, access status, completion counts by week and certificate
          status to manage access and understand course use. The administration
          dashboard excludes personal notes.
        </p>
        <p>
          Publishing a completion certificate is optional. Anyone with its
          unique link can see the name you choose, the course and issue date.
          You can unpublish an active certificate from your account. Revoked
          records are retained for administration until account deletion. Copies
          downloaded or shared by others may remain available.
        </p>
        <p>
          Optional support links open Buy Me a Coffee. That service handles your
          payment and any information you give it under its own privacy policy.
          Contributions do not change course access.
        </p>
        <h2>Who processes your information</h2>
        <p>
          Google or GitHub handles your chosen sign-in. Netlify hosts the
          website and runs the application server. Supabase provides
          authentication and PostgreSQL storage for enrollment and progress.
          These providers may process information outside your country. If you
          contact the operator by email, your address and message are used to
          respond to your request.
        </p>
        <p>
          The academy does not sell Google user data, use it for advertising or
          share it with other learners. The application uses Google account data
          only to provide sign-in and account features. Data may also be
          disclosed when required by law. External reading links and optional
          lab services have their own privacy practices.
        </p>

        <h2>Protection and retention</h2>
        <p>
          The site uses HTTPS and HTTP-only session cookies. Server checks and
          database row-level security restrict learner access to their own
          records. The hosting and database operators and authorized
          administrators may have technical access for maintenance and support.
        </p>
        <p>
          The academy keeps your account and learning records while your account
          exists. Deleting the account removes its linked enrollments, notes and
          progress from the active database. Provider logs and backup copies may
          remain until the relevant provider’s retention period expires. Account
          deletion does not erase files you downloaded or data in your browser’s
          local storage.
        </p>

        <h2 id="deletion">Access, correction and account deletion</h2>
        <p>
          Use Export JSON in the course to download your progress. Edit your
          notes and scores in the dashboard or weekly lessons. To request a
          copy, correction or deletion of account data, email{" "}
          <a href="mailto:mr.milonku@gmail.com">mr.milonku@gmail.com</a> from
          the address you use to sign in. For deletion, use the subject “Delete
          my Milon Engineering Academy account”. The operator may ask you to
          verify ownership. Never send a password or sign-in code.
        </p>
        <p>
          You can also revoke access through{" "}
          <a href="https://myaccount.google.com/connections">
            Google Account connections
          </a>{" "}
          or{" "}
          <a href="https://github.com/settings/applications">
            GitHub authorized applications
          </a>
          . Revoking access prevents future use of that authorization. To remove
          records already stored by the academy, request account deletion
          separately.
        </p>
        <p>
          Questions about this policy can be sent to Md. Mizanur Rahman at{" "}
          <a href="mailto:mr.milonku@gmail.com">mr.milonku@gmail.com</a>.
        </p>
        <a href="/academy">Return to Milon Engineering Academy →</a>
      </main>
    </>
  );
}
