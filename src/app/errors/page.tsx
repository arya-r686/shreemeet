import Link from "next/link";
import { ERROR_CODES, ERROR_PAGES } from "@/data/error-pages";

export default function ErrorsIndexPage() {
  return (
    <div className="min-h-dvh bg-surface-dark text-on-surface-dark py-section px-gutter-md lg:px-page-margin">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-champagne-gold/30 pb-gutter-md">
          <div>
            <span className="font-mono text-mono-sm uppercase text-champagne-gold">
              HTTP Status Showcase
            </span>
            <h1 className="font-headline text-headline-lg text-on-surface-dark">
              Custom Error Pages (11 Status Codes)
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-full bg-secondary text-on-secondary px-gutter-lg py-gutter-sm font-label text-label-lg"
          >
            ← Back to Showroom
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {ERROR_CODES.map((code) => {
            const spec = ERROR_PAGES[code];
            return (
              <Link
                key={code}
                href={`/errors/${code}`}
                className="rounded-lg bg-[#16181D] border border-outline/50 hover:border-champagne-gold transition-colors p-gutter-md flex flex-col gap-gutter-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-headline-md text-champagne-gold tabular-nums">
                    {spec.code}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-dark-elevated">
                    {spec.category}
                  </span>
                </div>
                <h2 className="font-title text-title-md text-on-surface-dark">
                  {spec.title}
                </h2>
                <p className="font-body text-body-sm text-on-surface-dark-elevated">
                  {spec.description}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
