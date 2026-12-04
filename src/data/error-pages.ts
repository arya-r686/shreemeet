export interface ErrorPageSpec {
  code: string;
  title: string;
  category: "4xx Client Error" | "5xx Server Error";
  tagline: string;
  description: string;
  hint: string;
  icon: string;
  accent: "gold" | "terracotta" | "navy";
}

export const ERROR_PAGES: Record<string, ErrorPageSpec> = {
  "400": {
    code: "400",
    title: "Bad Request",
    category: "4xx Client Error",
    tagline: "Blueprint Measurements Do Not Align",
    description:
      "The request syntax or payload sent to our server was malformed or missing required specifications.",
    hint: "Verify your form fields, query parameters, or JSON payload and try again.",
    icon: "architecture",
    accent: "terracotta",
  },
  "401": {
    code: "401",
    title: "Unauthorized",
    category: "4xx Client Error",
    tagline: "Showroom Vault Key Required",
    description:
      "Authentication credentials are missing or invalid for this protected resource.",
    hint: "Sign in with valid trade credentials or return to the public catalog.",
    icon: "key_off",
    accent: "gold",
  },
  "403": {
    code: "403",
    title: "Forbidden",
    category: "4xx Client Error",
    tagline: "Restricted Trade Access",
    description:
      "Your session is authenticated, but it does not have permission to view or modify this resource.",
    hint: "Contact your showroom administrator if you need elevated access.",
    icon: "lock",
    accent: "terracotta",
  },
  "404": {
    code: "404",
    title: "Not Found",
    category: "4xx Client Error",
    tagline: "This Tile Coordinate Doesn't Exist",
    description:
      "The requested page, slab specification, or URL could not be located in our showroom catalog.",
    hint: "Explore our five divisions or return to the main storefront.",
    icon: "explore_off",
    accent: "gold",
  },
  "408": {
    code: "408",
    title: "Request Timeout",
    category: "4xx Client Error",
    tagline: "Connection Timed Out Waiting for Request",
    description:
      "The server waited too long to receive the complete request from your browser or network.",
    hint: "Check your internet connection and retry sending your request.",
    icon: "hourglass_empty",
    accent: "navy",
  },
  "409": {
    code: "409",
    title: "Conflict",
    category: "4xx Client Error",
    tagline: "Specification State Conflict",
    description:
      "The request conflicts with the current state of the resource on the server (for example, a duplicate or stale update).",
    hint: "Refresh the latest catalog or submission state before retrying.",
    icon: "sync_problem",
    accent: "terracotta",
  },
  "429": {
    code: "429",
    title: "Too Many Requests",
    category: "4xx Client Error",
    tagline: "Dispatch Throttle Limit Reached",
    description:
      "Too many requests were sent in a short window. Rate limiting is active to protect showroom services.",
    hint: "Pause for a few moments before submitting another request.",
    icon: "speed",
    accent: "gold",
  },
  "500": {
    code: "500",
    title: "Internal Server Error",
    category: "5xx Server Error",
    tagline: "Unexpected Workshop Interruption",
    description:
      "An unexpected failure occurred inside the server while processing your request.",
    hint: "Try refreshing the page, or reach out to our Turbhe / Boisar desk if the issue persists.",
    icon: "handyman",
    accent: "terracotta",
  },
  "502": {
    code: "502",
    title: "Bad Gateway",
    category: "5xx Server Error",
    tagline: "Invalid Upstream Response",
    description:
      "Our gateway received an invalid or unreadable response from an upstream service.",
    hint: "This is usually temporary — wait a moment and reload the page.",
    icon: "router",
    accent: "navy",
  },
  "503": {
    code: "503",
    title: "Service Unavailable",
    category: "5xx Server Error",
    tagline: "Showroom Undergoing Maintenance",
    description:
      "The server is temporarily overloaded or down for scheduled architectural maintenance.",
    hint: "Please check back shortly while maintenance completes.",
    icon: "engineering",
    accent: "gold",
  },
  "504": {
    code: "504",
    title: "Gateway Timeout",
    category: "5xx Server Error",
    tagline: "Upstream Service Timed Out",
    description:
      "The upstream server took too long to respond while fulfilling your request.",
    hint: "Retry in a few seconds once upstream capacity clears.",
    icon: "timer_off",
    accent: "navy",
  },
};

export const ERROR_CODES = Object.keys(ERROR_PAGES);
