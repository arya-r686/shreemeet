import Link from "next/link";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-surface-container-low">
        <div className="max-w-3xl mx-auto px-gutter-md py-gutter-md flex items-center justify-between gap-gutter-md">
          <span className="font-mono text-mono-sm uppercase text-primary">
            Shreemeet Enterprises &amp; Mahi Meet NX
          </span>
          <Link
            href="/storefront"
            className="text-body-sm font-label underline underline-offset-4 hover:text-primary"
          >
            Back to Catalog
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-gutter-md py-section flex flex-col gap-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Privacy Policy
          </h1>
          <p className="font-mono text-mono-sm text-on-surface-variant mt-2">
            Last updated: December 4, 2026
          </p>
        </div>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            1. Who We Are
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            This digital catalog is operated by Shreemeet Enterprises (Turbhe,
            Navi Mumbai) and Mahi Meet NX (Boisar, Maharashtra). For privacy
            questions or data deletion requests, contact us at{" "}
            <span className="font-mono">+91 87798 74674</span>.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            2. Information We Collect
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Public browsing of our product catalog requires no account or login.
            We only collect information you voluntarily submit through our
            forms:
          </p>
          <ul className="list-disc pl-5 font-body text-body-md text-on-surface-variant flex flex-col gap-1">
            <li>
              <strong>Quote &amp; Sample Requests:</strong> Your name, optional
              email or phone number, project type, selected catalog items and
              quantities, and optional project notes.
            </li>
            <li>
              <strong>Showroom Visit Bookings:</strong> Your name, phone or
              WhatsApp number, selected showroom location, preferred visit date,
              and optional notes.
            </li>
            <li>
              <strong>Security &amp; Abuse Prevention Logs:</strong> Your IP
              address and request timestamps are temporarily processed for
              rate-limiting and anti-spam protection.
            </li>
          </ul>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            3. Cookies
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            We do not use advertising cookies or third-party behavioral tracking
            cookies. An essential, HTTP-only session cookie is used solely for
            authorized Trade Desk staff signing in to review enquiries.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            4. Third-Party Services
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Submitted enquiries and catalog assets are stored securely via
            Supabase. Embedded showroom maps are provided by Google Maps,
            typography by Google Fonts, and network edge security by Cloudflare.
            If you choose to continue an enquiry on WhatsApp, your pre-filled
            message is sent only when you press Send inside WhatsApp.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            5. Data Retention &amp; Your Rights
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Quote and showroom visit records are retained only as long as
            needed to respond to your enquiry and manage showroom appointments.
            You may request access, correction, or deletion of your submitted
            enquiry details at any time by contacting us.
          </p>
        </section>
      </main>
    </div>
  );
}
