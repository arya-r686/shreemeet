"use client";

import { useEffect, useState } from "react";
import { HERO_VIGNETTE_IMAGE } from "@/data/catalog";

export interface ArPreviewPayload {
  title: string;
  imageUrl: string;
  spec: string;
  quoteLabel: string;
  productId?: string;
}

interface ArModalProps {
  item: ArPreviewPayload | null;
  onClose: () => void;
  onAddToQuote: (item: { productId?: string; name: string }) => void;
}

export function ArModal({ item, onClose, onAddToQuote }: ArModalProps) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!item) return;
    setScale(1);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-obsidian-slate/85 flex items-center justify-center p-gutter-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="arModalTitle"
        className="w-full max-w-3xl rounded-lg bg-surface-dark text-on-surface-dark border border-champagne-gold overflow-hidden shadow-2xl flex flex-col"
      >
        <div className="px-gutter-lg py-gutter-md border-b border-outline flex items-center justify-between">
          <div>
            <span className="font-mono text-mono-sm text-champagne-gold uppercase">
              1:1 Scale AR Room Preview
            </span>
            <h2
              id="arModalTitle"
              className="font-headline text-headline-md text-on-surface-dark"
            >
              {item.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AR Preview"
            className="w-10 h-10 rounded-full border border-outline flex items-center justify-center hover:bg-surface-dark-elevated cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md">close</span>
          </button>
        </div>

        <div className="relative h-80 bg-obsidian-slate overflow-hidden flex items-center justify-center">
          <img
            src={HERO_VIGNETTE_IMAGE}
            alt="AR Room Environment Backdrop"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div
            style={{ transform: `scale(${scale})` }}
            className="relative z-10 w-72 h-56 rounded-sm border-2 border-champagne-gold shadow-2xl overflow-hidden transition-transform duration-150 bg-obsidian-slate flex items-center justify-center"
          >
            <img
              src={item.imageUrl}
              alt={item.title}
              className="w-full h-full object-contain pb-6"
            />
            <div className="bg-surface-dark/90 absolute bottom-0 inset-x-0 px-gutter-sm py-gutter-xs flex items-center justify-between">
              <span className="font-mono text-mono-sm text-champagne-gold">
                {item.spec}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-dark">
                1:1 Scale
              </span>
            </div>
          </div>
        </div>

        <div className="p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md bg-surface-dark-elevated">
          <label className="flex items-center gap-gutter-sm">
            <span className="font-mono text-mono-sm text-champagne-gold">
              Scale ({scale.toFixed(2)}×):
            </span>
            <input
              type="range"
              min="0.7"
              max="1.3"
              step="0.05"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="accent-secondary"
            />
          </label>
          <button
            type="button"
            onClick={() => {
              onAddToQuote({
                productId: item.productId,
                name: item.quoteLabel,
              });
              onClose();
            }}
            className="rounded-full bg-secondary text-on-secondary px-gutter-lg py-gutter-sm font-label text-label-lg cursor-pointer hover:opacity-95"
          >
            Add Placed Item to Quote
          </button>
        </div>
      </div>
    </div>
  );
}
