"use client";

import Link from "next/link";
import type { ErrorPageSpec } from "@/data/error-pages";

interface ErrorStatusViewProps {
  spec: ErrorPageSpec;
  onRetry?: () => void;
}

export function ErrorStatusView({ spec, onRetry }: ErrorStatusViewProps) {
  const accentRing =
    spec.accent === "terracotta"
      ? "border-tertiary/70 text-tertiary"
      : spec.accent === "navy"
        ? "border-primary/70 text-primary"
        : "border-champagne-gold text-champagne-gold";

  return (
    <div className="min-h-dvh bg-surface-dark text-on-surface-dark flex flex-col">
      {/* Dark Brand Header */}
      <header className="bg-[#1B1B19]/95 border-b border-champagne-gold/30">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-sm">
          <Link
            href="/"
            className="flex items-center gap-gutter-sm sm:gap-gutter-md"
          >
            <div className="pr-gutter-sm sm:pr-gutter-md border-r border-outline/40 flex items-center">
              <img
                src="/images/logos/shreemeet-logo.png"
                alt="Shreemeet Enterprises"
                className="h-8 sm:h-10 w-auto object-contain rounded-sm"
              />
            </div>
            <div className="flex items-center">
              <img
                src="/images/logos/mahimeet-logo.png"
                alt="Mahi Meet NX"
                className="h-8 sm:h-10 w-auto object-contain rounded-sm"
              />
            </div>
          </Link>

          <Link
            href="/"
            className="rounded-full border border-champagne-gold/60 text-champagne-gold px-gutter-md py-1.5 font-label text-label-sm hover:bg-champagne-gold hover:text-obsidian-slate transition-colors"
          >
            ← Back to Showroom
          </Link>
        </div>
      </header>

      {/* Main Architectural Error Stage */}
      <main className="flex-1 relative overflow-hidden flex items-center justify-center px-gutter-md py-section">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(198,162,83,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(198,162,83,0.22) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(198,162,83,0.12)_0%,rgba(17,19,23,0.94)_70%)]"
        />

        <div className="relative z-10 w-full max-w-3xl rounded-xl bg-[#16181D]/95 border border-champagne-gold/50 p-gutter-lg sm:p-gutter-xl shadow-2xl flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-end border-b border-outline/40 pb-gutter-sm">
            <span className="font-mono text-mono-sm text-on-surface-dark-elevated">
              HTTP STATUS {spec.code}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center">
            {/* Sculptural Status Code Slab */}
            <div className="md:col-span-5 flex flex-col items-center justify-center rounded-lg bg-black/70 border border-outline/50 p-gutter-lg text-center">
              <div
                className={`w-14 h-14 rounded-full border-2 flex items-center justify-center mb-gutter-sm ${accentRing}`}
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  aria-hidden="true"
                >
                  {spec.icon}
                </span>
              </div>
              <div className="font-display text-[clamp(3.5rem,7vw,5rem)] leading-none font-bold text-champagne-gold tracking-tight tabular-nums">
                {spec.code}
              </div>
              <div className="mt-gutter-xs font-mono text-mono-sm uppercase tracking-widest text-on-surface-dark-elevated">
                {spec.title}
              </div>
            </div>

            {/* Description & Action */}
            <div className="md:col-span-7 flex flex-col gap-gutter-sm">
              <h1 className="font-headline text-headline-md sm:text-headline-lg text-on-surface-dark text-balance">
                {spec.tagline}
              </h1>
              <p className="font-body text-body-md text-on-surface-dark-elevated">
                {spec.description}
              </p>
              <p className="font-mono text-mono-sm text-champagne-gold/90 bg-black/40 border border-outline/40 rounded-md px-gutter-md py-gutter-sm">
                {spec.hint}
              </p>

              <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-sm">
                <Link
                  href="/"
                  className="rounded-full bg-secondary text-on-secondary px-gutter-lg py-gutter-sm font-label text-label-lg hover:opacity-95 transition-opacity"
                >
                  Return to Catalog
                </Link>
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="rounded-full border border-champagne-gold/60 text-champagne-gold px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-champagne-gold/10 transition-colors cursor-pointer"
                  >
                    Try Again
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
