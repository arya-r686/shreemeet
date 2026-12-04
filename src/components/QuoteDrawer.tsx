"use client";

import { useEffect, useState } from "react";
import type { QuoteItemInput, QuoteSubmission } from "@/types/catalog";

const WHATSAPP_NUMBER = "918779874674";

interface QuoteDrawerProps {
  open: boolean;
  items: QuoteItemInput[];
  onClose: () => void;
  onUpdateQty: (name: string, delta: number) => void;
  onRemoveItem: (name: string) => void;
  onClearItems: () => void;
}

export function QuoteDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearItems,
}: QuoteDrawerProps) {
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] =
    useState<QuoteSubmission["projectType"]>("Retail");
  const [notes, setNotes] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function buildWhatsAppUrl(
    refCode: string,
    name: string,
    list: QuoteItemInput[],
    extraNotes: string,
  ) {
    const lines = [
      `Hello Shreemeet Enterprises!`,
      `Enquiry Reference: ${refCode}`,
      `Name: ${name}`,
      ...(email.trim() ? [`Email: ${email.trim()}`] : []),
      ``,
      `Selected Products:`,
      ...(list.length > 0
        ? list.map((item, i) => `${i + 1}. ${item.name} × ${item.quantity}`)
        : ["- General Catalogue Enquiry"]),
      ...(extraNotes.trim() ? [``, `Notes: ${extraNotes.trim()}`] : []),
    ];
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone: email.trim(),
          projectType,
          notes,
          items,
          companyWebsite,
        }),
      });
      const data = (await res.json()) as {
        quote?: QuoteSubmission;
        error?: string;
      };
      if (!res.ok || !data.quote) {
        setError(data.error ?? "Failed to save enquiry.");
        return;
      }

      const refCode = data.quote.referenceCode;
      const waLink = buildWhatsAppUrl(refCode, customerName.trim(), items, notes);
      setSubmittedRef(refCode);
      setWhatsappUrl(waLink);
      setCustomerName("");
      setEmail("");
      setNotes("");
      onClearItems();

      window.open(waLink, "_blank", "noopener,noreferrer");
    } catch {
      setError("Network error while saving enquiry.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-obsidian-slate/70 flex justify-end"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="quoteDrawerTitle"
        className="w-full max-w-md bg-surface text-on-surface h-dvh p-gutter-lg sm:p-gutter-xl shadow-2xl border-l border-champagne-gold flex flex-col gap-gutter-lg overflow-y-auto overscroll-contain"
      >
        <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
          <div>
            <span className="font-mono text-mono-sm uppercase text-tertiary">
              Structured Lead • No Login Required
            </span>
            <h2
              id="quoteDrawerTitle"
              className="font-headline text-headline-md text-on-surface"
            >
              Enquiry List
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Enquiry List"
            className="w-10 h-10 rounded-full border border-outline-variant flex items-center justify-center hover:bg-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
          {items.length === 0 ? (
            <li>
              No items added yet — tap &ldquo;+ Add to Enquiry&rdquo; on any
              product, or send a general enquiry below.
            </li>
          ) : (
            items.map((item) => (
              <li
                key={item.name}
                className="rounded-sm bg-surface-container-low border border-outline-variant px-gutter-md py-gutter-xs text-on-surface flex items-center justify-between gap-gutter-sm"
              >
                <span className="font-medium flex-1">{item.name}</span>
                <div className="flex items-center gap-gutter-xs shrink-0">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.name}`}
                    onClick={() => onUpdateQty(item.name, -1)}
                    className="w-7 h-7 rounded-full border border-outline-variant flex items-center justify-center text-body-sm hover:bg-surface-container cursor-pointer"
                  >
                    -
                  </button>
                  <span className="font-mono text-mono-sm tabular-nums min-w-[20px] text-center">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.name}`}
                    onClick={() => onUpdateQty(item.name, 1)}
                    className="w-7 h-7 rounded-full border border-outline-variant flex items-center justify-center text-body-sm hover:bg-surface-container cursor-pointer"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => onRemoveItem(item.name)}
                    className="ml-1 text-error hover:opacity-80 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-body-md">
                      delete
                    </span>
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md mt-auto">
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
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Your Name *"
            className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (Optional)"
            className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
          />
          <select
            value={projectType}
            onChange={(e) =>
              setProjectType(e.target.value as QuoteSubmission["projectType"])
            }
            className="rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
          >
            <option value="Retail">Retail</option>
            <option value="Wholesale / B2B">Wholesale / B2B</option>
            <option value="Architect / Interior Designer">
              Architect / Interior Designer
            </option>
          </select>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Project notes, dimensions, or delivery city..."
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
            className="rounded-full bg-[#1B6B47] text-white py-gutter-md font-label text-label-lg cursor-pointer disabled:opacity-60 hover:opacity-95 transition-opacity"
          >
            {submitting ? "Saving Enquiry..." : "Save & Open in WhatsApp"}
          </button>

          {submittedRef && (
            <div className="rounded-md bg-surface-container-low border border-[#1B6B47] p-gutter-md flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-sm text-on-surface">
                  Enquiry saved! Reference Code:
                </span>
                <span className="rounded-sm bg-[#1B6B47] text-white px-gutter-sm py-0.5 font-mono text-mono-sm font-semibold">
                  {submittedRef}
                </span>
              </div>
              <p className="font-body text-[12px] text-on-surface-variant">
                Press <strong>Send</strong> in WhatsApp to complete your message.
              </p>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center justify-center rounded-full bg-[#25D366] text-obsidian-slate px-gutter-md py-gutter-xs font-label text-label-sm font-semibold"
                >
                  Open WhatsApp Pre-Filled Message →
                </a>
              )}
            </div>
          )}
        </form>
      </aside>
    </div>
  );
}
