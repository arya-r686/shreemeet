import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ErrorStatusView } from "@/components/ErrorStatusView";
import { ERROR_CODES, ERROR_PAGES } from "@/data/error-pages";

export function generateStaticParams() {
  return ERROR_CODES.map((code) => ({ code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const spec = ERROR_PAGES[code];
  if (!spec) {
    return { title: "404 Not Found — Shreemeet Enterprises & Mahi Meet NX" };
  }
  return {
    title: `${spec.code} ${spec.title} — Shreemeet Enterprises & Mahi Meet NX`,
    description: spec.description,
  };
}

export default async function StatusCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const spec = ERROR_PAGES[code];
  if (!spec) {
    notFound();
  }
  return <ErrorStatusView spec={spec} />;
}
