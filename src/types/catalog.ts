export type DepartmentKey = "all" | "wall-murals" | "medallions" | "sculptures";

export type FinishType =
  | "Terracotta"
  | "Obsidian Charcoal"
  | "Raw Stone"
  | "Gold Accented";

export interface Product {
  id: string;
  slug: string;
  companyName?: string;
  colour?: string;
  division?: string;
  mainCategory?: string;
  subcategory?: string;
  productType?: string;
  title: string;
  subtitle: string;
  description: string;
  department: Exclude<DepartmentKey, "all">;
  finish: FinishType;
  badge: string;
  arTitle: string;
  arSpec: string;
  imageUrl: string;
  quoteLabel: string;
  searchKeywords: string;
  featuredBorder?: boolean;
  badgeTone?: "dark" | "tertiary";
  specs: {
    originOrBrand: string;
    dimensions: string;
    application: string;
    supplyMode: string;
  };
}

export interface BrandCategory {
  title: string;
  highlighted?: boolean;
  items: { name: string; highlighted?: boolean }[];
}

export interface ShowroomInfo {
  id: "turbhe" | "boisar";
  eyebrow: string;
  badgeLetter: string;
  logoUrl: string;
  name: string;
  subtitle: string;
  address: string;
  addressHighlight: string;
  hours: string;
  rating: string;
  mapEmbedUrl: string;
  mapExternalUrl: string;
  variant: "light" | "dark";
}

export interface QuoteItemInput {
  productId?: string;
  name: string;
  quantity: number;
}

export interface QuoteSubmission {
  id: string;
  referenceCode: string;
  customerName: string;
  phone: string;
  projectType: "Retail" | "Wholesale / B2B" | "Architect / Interior Designer";
  notes: string;
  items: QuoteItemInput[];
  status: "new" | "contacted";
  createdAt: string;
}

export interface ShowroomVisitSubmission {
  id: string;
  referenceCode: string;
  visitorName: string;
  phone: string;
  showroom: "turbhe" | "boisar";
  preferredDate: string;
  notes: string;
  createdAt: string;
}
