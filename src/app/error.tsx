"use client";

import { ErrorStatusView } from "@/components/ErrorStatusView";
import { ERROR_PAGES } from "@/data/error-pages";

export default function AppErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <ErrorStatusView spec={ERROR_PAGES["500"]} onRetry={reset} />;
}
