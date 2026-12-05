"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { QuoteSubmission, ShowroomVisitSubmission } from "@/types/catalog";

export default function QuotesDeskPage() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [accessKey, setAccessKey] = useState("");
  const [authError, setAuthError] = useState("");
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [quotes, setQuotes] = useState<QuoteSubmission[]>([]);
  const [visits, setVisits] = useState<ShowroomVisitSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadSubmissions() {
    setLoading(true);
    try {
      const sessionRes = await fetch("/api/admin/session");
      const sessionData = (await sessionRes.json()) as { authenticated?: boolean };
      if (!sessionData.authenticated) {
        setAuthenticated(false);
        setQuotes([]);
        setVisits([]);
        return;
      }

      setAuthenticated(true);
      const [qRes, vRes] = await Promise.all([
        fetch("/api/quotes"),
        fetch("/api/visits"),
      ]);
      if (qRes.status === 401 || vRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (qRes.ok) {
        const qData = (await qRes.json()) as { quotes: QuoteSubmission[] };
        setQuotes(qData.quotes);
      }
      if (vRes.ok) {
        const vData = (await vRes.json()) as {
          visits: ShowroomVisitSubmission[];
        };
        setVisits(vData.visits);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setSubmittingAuth(true);
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accessKey }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setAuthError(data.error ?? "Authentication failed.");
        return;
      }
      setAccessKey("");
      await loadSubmissions();
    } finally {
      setSubmittingAuth(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    setAuthenticated(false);
    setQuotes([]);
    setVisits([]);
  }

  useEffect(() => {
    loadSubmissions();
  }, []);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="bg-surface-dark text-on-surface-dark border-b border-champagne-gold">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <span className="font-mono text-mono-sm text-champagne-gold uppercase">
              Shreemeet Enterprises &amp; Mahi Meet NX
            </span>
            <h1 className="font-headline text-headline-md text-on-surface-dark">
              Trade Desk — Quote &amp; Showroom Visit Submissions
            </h1>
          </div>
          <div className="flex items-center gap-gutter-sm">
            {authenticated && (
              <>
                <button
                  type="button"
                  onClick={loadSubmissions}
                  className="rounded-full border border-champagne-gold text-champagne-gold px-gutter-md py-gutter-xs font-label text-label-sm cursor-pointer"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-outline-variant text-on-surface-dark px-gutter-md py-gutter-xs font-label text-label-sm cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            )}
            <Link
              href="/storefront"
              className="rounded-full bg-secondary text-on-secondary px-gutter-md py-gutter-xs font-label text-label-sm"
            >
              ← Back to Catalog
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin py-section flex flex-col gap-gutter-xl">
        {loading ? (
          <p className="font-mono text-mono-md text-on-surface-variant">
            Verifying Trade Desk session...
          </p>
        ) : !authenticated ? (
          <section className="max-w-md mx-auto w-full rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div>
              <h2 className="font-headline text-headline-md text-on-surface">
                Admin Sign-In Required
              </h2>
              <p className="font-body text-body-md text-on-surface-variant mt-1">
                Enter your Trade Desk access key to view customer quote requests and showroom bookings.
              </p>
            </div>
            <form onSubmit={handleLogin} className="flex flex-col gap-gutter-sm">
              <input
                type="password"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                placeholder="Trade Desk Access Key"
                required
                autoComplete="current-password"
                className="rounded-sm bg-surface border border-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface"
              />
              {authError && (
                <p className="font-body text-body-sm text-error">{authError}</p>
              )}
              <button
                type="submit"
                disabled={submittingAuth}
                className="rounded-full bg-secondary text-on-secondary px-gutter-lg py-gutter-sm font-label text-label-sm cursor-pointer disabled:opacity-60"
              >
                {submittingAuth ? "Verifying..." : "Unlock Trade Desk"}
              </button>
            </form>
          </section>
        ) : (
          <>
            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                Quote &amp; Sample Requests ({quotes.length})
              </h2>
              {quotes.length === 0 ? (
                <p className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg font-body text-body-md text-on-surface-variant">
                  No quote requests submitted yet. Add items from the catalog
                  and submit a quote to see it persisted here.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  {quotes.map((q) => (
                    <article
                      key={q.id}
                      className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-mono-sm text-primary font-semibold">
                          {q.referenceCode}
                        </span>
                        <span className="rounded-full bg-secondary-container text-on-secondary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm">
                          {q.projectType}
                        </span>
                      </div>
                      <h3 className="font-title text-title-md text-on-surface">
                        {q.customerName}
                      </h3>
                      <p className="font-mono text-mono-sm text-on-surface-variant">
                        {q.phone}
                      </p>
                      {q.items.length > 0 && (
                        <ul className="mt-gutter-xs flex flex-col gap-1 font-body text-body-sm">
                          {q.items.map((item) => (
                            <li key={item.name}>
                              • {item.name} × {item.quantity}
                            </li>
                          ))}
                        </ul>
                      )}
                      {q.notes && (
                        <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant italic">
                          &ldquo;{q.notes}&rdquo;
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-headline-md text-on-surface">
                Showroom Visit Bookings ({visits.length})
              </h2>
              {visits.length === 0 ? (
                <p className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg font-body text-body-md text-on-surface-variant">
                  No showroom visits scheduled yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  {visits.map((v) => (
                    <article
                      key={v.id}
                      className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-mono-sm text-primary font-semibold">
                          {v.referenceCode}
                        </span>
                        <span className="rounded-full bg-primary-container text-on-primary-container px-gutter-sm py-gutter-xs font-mono text-mono-sm uppercase">
                          {v.showroom === "turbhe"
                            ? "Turbhe Flagship"
                            : "Boisar Mahi Meet NX"}
                        </span>
                      </div>
                      <h3 className="font-title text-title-md text-on-surface">
                        {v.visitorName}
                      </h3>
                      <p className="font-mono text-mono-sm text-on-surface-variant">
                        {v.phone} • Date: {v.preferredDate}
                      </p>
                      {v.notes && (
                        <p className="font-body text-body-sm text-on-surface-variant italic">
                          &ldquo;{v.notes}&rdquo;
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
