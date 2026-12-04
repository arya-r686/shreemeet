"use client";

import "./globals.css";
import { ErrorStatusView } from "@/components/ErrorStatusView";
import { ERROR_PAGES } from "@/data/error-pages";

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Playfair:ital,wght@0,600;0,700;1,600&family=Spline+Sans+Mono:wght@500;600&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface-dark text-on-surface-dark font-body antialiased">
        <ErrorStatusView spec={ERROR_PAGES["500"]} onRetry={reset} />
      </body>
    </html>
  );
}
