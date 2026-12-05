import Link from "next/link";

export default function TermsOfServicePage() {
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
            Terms of Service
          </h1>
          <p className="font-mono text-mono-sm text-on-surface-variant mt-2">
            Last updated: December 4, 2026
          </p>
        </div>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            1. Catalog &amp; Enquiries
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            This website serves as an architectural product catalog and enquiry
            portal for Shreemeet Enterprises and Mahi Meet NX. Submitting a
            quote request or showroom visit booking does not constitute a
            binding purchase contract or online payment transaction.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            2. Product Representation &amp; Availability
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Natural stone, handcrafted sculptures, tiles, and bath fittings may
            exhibit natural variations in colour, grain, and finish. All
            specifications, stock availability, and commercial quotations are
            confirmed directly by our showroom team.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            3. Acceptable Use
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Automated scraping, spam submissions, attempts to bypass rate
            limits, or unauthorized access to administrative endpoints are
            prohibited.
          </p>
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-title text-title-lg text-on-surface">
            4. Intellectual Property
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            All catalog content, software code, and proprietary branding
            belong to Shreemeet Enterprises &amp; Mahi Meet NX and their
            respective brand partners. Unauthorized reproduction or commercial
            redistribution is prohibited.
          </p>
        </section>
      </main>
    </div>
  );
}
