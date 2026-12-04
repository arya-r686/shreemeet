export function TopUtilityBar() {
  return (
    <div className="bg-surface-dark text-on-surface-dark border-b border-champagne-gold">
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin py-gutter-xs flex flex-wrap items-center justify-between gap-gutter-sm">
        <p className="font-body text-body-sm text-on-surface-dark-elevated">
          Retail &amp; Wholesale Supply{" "}
          <span className="text-champagne-gold mx-gutter-xs">|</span> Pan-India
          Delivery (Maharashtra, Goa, Karnataka, UP &amp; More)
        </p>
        <a
          href="tel:+918779874674"
          className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-champagne-gold tabular-nums hover:underline"
        >
          <span
            className="material-symbols-outlined text-body-md"
            aria-hidden="true"
          >
            call
          </span>
          <span>Call / WhatsApp: +91 87798 74674</span>
        </a>
      </div>
    </div>
  );
}
