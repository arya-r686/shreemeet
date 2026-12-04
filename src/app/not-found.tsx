import { ErrorStatusView } from "@/components/ErrorStatusView";
import { ERROR_PAGES } from "@/data/error-pages";

export default function NotFoundPage() {
  return <ErrorStatusView spec={ERROR_PAGES["404"]} />;
}
