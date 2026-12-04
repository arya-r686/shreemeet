"use client";

import { useEffect, useState } from "react";
import type { ShowroomVisitSubmission } from "@/types/catalog";

interface VisitModalProps {
  open: boolean;
  initialShowroom?: "turbhe" | "boisar";
  onClose: () => void;
}

export function VisitModal({
  open,
  initialShowroom = "turbhe",
  onClose,
}: VisitModalProps) {
  const [visitorName, setVisitorName] = useState("");
  const [phone, setPhone] = useState("");
  const [showroom, setShowroom] = useState<"turbhe" | "boisar">(initialShowroom);
  const [preferredDate, setPreferredDate] = useState("");
  const [notes, setNotes] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  useEffect(() => {
    setShowroom(initialShowroom);
  }, [initialShowroom]);

  useEffect(() => {
    if (!open) return;
    setConfirmedRef(null);
    setError(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorName,
          phone,
          showroom,
          preferredDate,
          notes,
          companyWebsite,
        }),
      });
      const data = (await res.json()) as {
        visit?: ShowroomVisitSubmission;
        error?: string;
      };
      if (!res.ok || !data.visit) {
        setError(data.error ?? "Could not book visit.");
        return;
      }
      setConfirmedRef(data.visit.referenceCode);
      setVisitorName("");
      setPhone("");
      setPreferredDate("");
      setNotes("");
    } catch {
      setError("Network error while booking visit.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-obsidian-slate/75 flex items-center justify-center p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="visitModalTitle"
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain rounded-lg bg-surface text-on-surface border border-champagne-gold p-gutter-lg sm:p-gutter-xl shadow-2xl flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
          <div>
            <span className="font-mono text-mono-sm uppercase text-tertiary">
              Experience Centers
            </span>
            <h2
              id="visitModalTitle"
              className="font-headline text-headline-md text-on-surface"
            >
              Book Showroom Visit
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Visit Modal"
            className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
          <input
            type="text"
            name="companyWebsite"
            value={companyWebsite}
            onChange={(e) => setCompanyWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="sr-only"
          />
          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={() => setShowroom("turbhe")}
              className={`rounded-md border p-gutter-sm text-left cursor-pointer ${
                showroom === "turbhe"
                  ? "border-primary bg-primary-container text-on-primary-container"
                  : "border-outline-variant bg-surface-container-low"
              }`}
            >
              <div className="font-title text-body-sm font-semibold">
                Shreemeet Enterprises
              </div>
              <div className="font-mono text-mono-sm text-on-surface-variant">
                Turbhe, Navi Mumbai
              </div>
            </button>
            <button
              type="button"
              onClick={() => setShowroom("boisar")}
              className={`rounded-md border p-gutter-sm text-left cursor-pointer ${
                showroom === "boisar"
                  ? "border-primary bg-primary-container text-on-primary-container"
                  : "border-outline-variant bg-surface-container-low"
              }`}
            >
              <div className="font-title text-body-sm font-semibold">
                Mahi Meet NX
              </div>
              <div className="font-mono text-mono-sm text-on-surface-variant">
                Boisar, Palghar
              </div>
            </button>
          </div>

          <input
            type="text"
            required
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
            placeholder="Your Name / Firm"
            className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone / WhatsApp (+91)"
            className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md"
          />
          <input
            type="date"
            required
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-mono text-mono-md"
          />
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Materials you want to inspect (e.g., 15mm Statuario, Bathware)..."
            className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-body text-body-sm"
          />

          {error && (
            <p className="rounded-sm bg-error text-on-error p-gutter-sm font-body text-body-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-secondary text-on-secondary py-gutter-md font-label text-label-lg cursor-pointer disabled:opacity-60"
          >
            {submitting ? "Scheduling..." : "Confirm Showroom Appointment"}
          </button>

          {confirmedRef && (
            <p className="rounded-sm bg-success text-on-success p-gutter-md font-body text-body-sm">
              Visit confirmed! Reference <strong>{confirmedRef}</strong>. Our{" "}
              {showroom === "turbhe" ? "Turbhe" : "Boisar"} showroom team will
              be ready for you.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
