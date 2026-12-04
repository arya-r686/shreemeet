import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import "./globals.css";

export const instant = false;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "SHREEMEET ENTERPRISES & MAHI MEET NX — 3D & AR E-Commerce Catalog",
  description:
    "Premium Tiles, Imported Slabs, Natural Stone, Bathware & Floor Protection — Direct Retail & Wholesale with interactive 3D & AR previews.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" className="scroll-smooth" data-csp-nonce={nonce ? "active" : undefined}>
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
      <body className="bg-surface text-on-surface font-body antialiased selection:bg-secondary selection:text-on-secondary min-h-dvh flex flex-col overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
