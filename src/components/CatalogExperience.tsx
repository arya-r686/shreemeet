"use client";

import { useEffect, useState } from "react";
import type {
  Product,
  QuoteItemInput,
  ShowroomInfo,
} from "@/types/catalog";
import { BrandsSection } from "./BrandsSection";
import { GlimpsesHoverStage } from "./GlimpsesHoverStage";
import { QuoteDrawer } from "./QuoteDrawer";
import { VisitModal } from "./VisitModal";

interface CatalogExperienceProps {
  initialProducts: Product[];
  showrooms: ShowroomInfo[];
}

type CategorySlug =
  | "tiles"
  | "sanitaryware-bath-fittings"
  | "handmade-products"
  | "bathroom-accessories"
  | "natural-stone-mosaics"
  | "uncategorised";

interface SubcategoryMeta {
  id: string;
  slug: string;
  name: string;
  description: string;
  count: number;
  brands: string[];
}

interface MainCategoryMeta {
  id: string;
  slug: CategorySlug;
  name: string;
  description: string;
  backdropUrl: string;
  count: number;
  brands: string[];
  subcategories: SubcategoryMeta[];
}

const DEFAULT_CATEGORIES: MainCategoryMeta[] = [
  {
    id: "cat-tiles",
    slug: "tiles",
    name: "Tiles",
    description: "Porcelain Slabs, GVT, Moroccan & Designer Floor/Wall Tiles",
    backdropUrl:
      "https://lh3.googleusercontent.com/aida/ALJJyrCIXdlCjdxfVy1SvUeu-9Cu8ny_EBqI0Fncu5uUpuBSSS21DxFGbvxlbuTZFGjwY0xK1vOTgGtUtSOP8Ehk4PeOo4w6CalpiepDjgJCGWo3QjdIJwVtkOD9deFaMGyUIX3fHSpO-mTY1YY-iDvz0XNJc04w8vZByp1WK2uQMiT3LaLpWUgy_5BBGMwPxE5UXCKxCa-YnB3zPNlvCr8ueRAuevRcq6HCytfVq6gSclr6wkv3cw0_ny3VPCPCXw",
    count: 0,
    brands: [],
    subcategories: [
      { id: "sub-porcelain-slabs", slug: "porcelain-slabs", name: "Porcelain Slabs", description: "", count: 0, brands: [] },
      { id: "sub-floor-wall-tiles", slug: "floor-wall-tiles", name: "Floor & Wall Tiles", description: "", count: 0, brands: [] },
      { id: "sub-designer-tiles", slug: "designer-moroccan-tiles", name: "Designer & Moroccan Tiles", description: "", count: 0, brands: [] },
      { id: "sub-tile-adhesives", slug: "adhesives-protection", name: "Adhesives & Floor Protection", description: "", count: 0, brands: [] },
    ],
  },
  {
    id: "cat-sanitaryware-bath",
    slug: "sanitaryware-bath-fittings",
    name: "Sanitaryware & Bath Fittings",
    description: "Wash Basins, Wall Hung & One Piece Toilets, Mixers & Rain Showers",
    backdropUrl:
      "https://lh3.googleusercontent.com/aida/ALJJyrBg3hkUBxggDF9Sd8VtnBLG6euDsiEoHY56Uqjbhzd3MNc7e85DfuW-FOf7eHhVDEkhTP-Tt1VQUQc6YrBM74HAZt4nOnvXkdiDC4nQRx9uS-WyNVogBp9a77AJKE7bFwZhzvJ6YSEZko9VtJhLCB1cQHpD1JmfgEFt9joqmhJFj87kw31dhjFVyyvSn09WlZWrswrANn6-TMvYe5hXfgDQtlSSwAgX6DM85Xhj6iUcMf-F9H3-KDNZ3l1tNveYVmBd",
    count: 0,
    brands: [],
    subcategories: [
      { id: "sub-sanitaryware", slug: "sanitaryware", name: "Sanitaryware", description: "", count: 0, brands: [] },
      { id: "sub-bath-fittings", slug: "bath-fittings", name: "Bath Fittings", description: "", count: 0, brands: [] },
    ],
  },
  {
    id: "cat-handmade",
    slug: "handmade-products",
    name: "Handmade Products",
    description: "Wekarigar Terracotta Reliefs, Sculptures & Sacred Medallions",
    backdropUrl: "/images/products/15-wekarigar-facade-grid-9x13.jpg",
    count: 22,
    brands: ["Wekarigar"],
    subcategories: [
      { id: "sub-wall-reliefs", slug: "wall-reliefs-murals", name: "Wall Reliefs & Murals", description: "", count: 11, brands: ["Wekarigar"] },
      { id: "sub-sacred-medallions", slug: "sacred-medallions", name: "Sacred Medallions", description: "", count: 2, brands: ["Wekarigar"] },
      { id: "sub-sculptures", slug: "freestanding-sculptures", name: "Freestanding Sculptures", description: "", count: 9, brands: ["Wekarigar"] },
    ],
  },
  {
    id: "cat-accessories",
    slug: "bathroom-accessories",
    name: "Bathroom Accessories",
    description: "Soap Dishes, Towel Racks, Dispensers, Mirrors, Shelves & Hooks",
    backdropUrl:
      "https://nddvrplgtjtepesufmog.supabase.co/storage/v1/object/public/catalog-images/avon-touch/avon-breza-series-pvd-gold-napkin-ring-p10-2.jpg",
    count: 265,
    brands: ["Avon Touch"],
    subcategories: [
      { id: "sub-soap-dispensers", slug: "soap-dishes-dispensers", name: "Soap Dishes & Dispensers", description: "", count: 87, brands: ["Avon Touch"] },
      { id: "sub-towel-racks", slug: "towel-rods-racks-rings", name: "Towel Rods, Racks & Rings", description: "", count: 64, brands: ["Avon Touch"] },
      { id: "sub-hooks-mirrors", slug: "hooks-holders-mirrors", name: "Hooks, Holders & Mirrors", description: "", count: 95, brands: ["Avon Touch"] },
      { id: "sub-shelves-utility", slug: "shelves-corners-utility", name: "Shelves, Corners & Utility", description: "", count: 19, brands: ["Avon Touch"] },
    ],
  },
  {
    id: "cat-stone-mosaics",
    slug: "natural-stone-mosaics",
    name: "Natural Stone & Mosaics",
    description: "Desert Glisten, Bianco Ora, Travertine, Basalt & Wall Cladding",
    backdropUrl:
      "https://lh3.googleusercontent.com/aida/ALJJyrCnf15kGPte-em2BgIdrXO-Vl1XmGPYlfjnmgXlwxivEqnBcHJ_V9El6PTsDB4BWls6xS-7dxuPfyxJIcUKuTI7jcwF6QWoQc_XcK5CLMgP8Iam9-5slZ2hXCCneMrRNlmMWrVM3N7IvoYXawVviD2zsQmCrrUDiMAQyFPX1UGBhbxjsmNnkHaxapurcJUUIqn2dmhbfF54Afpppf8VQ8rKFgXa5cOcgEZzkTJDfLUNP6_k3b24kU6CnzCmLeW1GwE",
    count: 0,
    brands: [],
    subcategories: [
      { id: "sub-stone-cladding", slug: "natural-stone-cladding", name: "Natural Stone Cladding", description: "", count: 0, brands: [] },
      { id: "sub-stone-mosaics", slug: "stone-mosaics", name: "Stone Mosaics", description: "", count: 0, brands: [] },
    ],
  },
];

export function CatalogExperience({
  initialProducts,
  showrooms,
}: CatalogExperienceProps) {
  const [categories, setCategories] = useState<MainCategoryMeta[]>(DEFAULT_CATEGORIES);
  const [uncategorisedMeta, setUncategorisedMeta] = useState<MainCategoryMeta | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategorySlug | null>(null);
  const [activeSubcategory, setActiveSubcategory] = useState<string>("all");
  const [activeBrand, setActiveBrand] = useState<string>("all");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [totalProducts, setTotalProducts] = useState<number>(initialProducts.length);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [quoteDrawerOpen, setQuoteDrawerOpen] = useState(false);
  const [visitModalOpen, setVisitModalOpen] = useState(false);
  const [visitShowroom, setVisitShowroom] = useState<"turbhe" | "boisar">(
    "turbhe",
  );
  const [quoteItems, setQuoteItems] = useState<QuoteItemInput[]>([]);

  // Load live category tree + counts + brands from Supabase
  useEffect(() => {
    fetch("/api/categories")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            categories?: MainCategoryMeta[];
            uncategorised?: MainCategoryMeta | null;
          } | null,
        ) => {
          if (data?.categories && data.categories.length > 0) {
            setCategories(data.categories);
          }
          if (data?.uncategorised) {
            setUncategorisedMeta(data.uncategorised);
          }
        },
      )
      .catch(() => {});
  }, []);

  // Sync filtered & paginated products from Supabase via /api/products
  useEffect(() => {
    if (!activeCategory) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoadingProducts(true);
      try {
        const params = new URLSearchParams();
        params.set("category", activeCategory);
        params.set("page", String(page));
        params.set("limit", "24");
        if (activeSubcategory !== "all") params.set("subcategory", activeSubcategory);
        if (activeBrand !== "all") params.set("brand", activeBrand);
        if (searchQuery.trim()) params.set("q", searchQuery.trim());

        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            products: Product[];
            total: number;
            totalPages: number;
          };
          setProducts(data.products);
          setTotalProducts(data.total);
          setTotalPages(data.totalPages);
        }
      } catch {
        // Ignore aborted requests
      } finally {
        setLoadingProducts(false);
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [activeCategory, activeSubcategory, activeBrand, searchQuery, page]);

  function addQuoteItem(item: { productId?: string; name: string }) {
    setQuoteItems((prev) => {
      const existing = prev.find((i) => i.name === item.name);
      if (existing) {
        return prev.map((i) =>
          i.name === item.name ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setQuoteDrawerOpen(true);
  }

  function updateQuoteQty(name: string, delta: number) {
    setQuoteItems((prev) =>
      prev
        .map((i) =>
          i.name === name ? { ...i, quantity: i.quantity + delta } : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }

  function removeQuoteItem(name: string) {
    setQuoteItems((prev) => prev.filter((i) => i.name !== name));
  }

  return (
    <>
      {/* MAIN STICKY DARK HEADER */}
      <header className="sticky top-0 z-40 bg-[#1B1B19]/95 backdrop-blur-md text-on-surface-dark border-b border-champagne-gold/30">
        <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin py-gutter-sm flex items-center justify-between gap-gutter-sm sm:gap-gutter-md">
          <a href="#hero" className="flex items-center gap-gutter-sm sm:gap-gutter-md shrink-0 min-w-0">
            <div className="pr-gutter-sm sm:pr-gutter-md border-r border-outline/40 flex items-center">
              <img
                src="/images/logos/shreemeet-logo.png"
                alt="Shreemeet Enterprises — Turbhe, Navi Mumbai"
                className="h-8 sm:h-11 w-auto max-w-[34vw] sm:max-w-none object-contain rounded-sm"
              />
            </div>
            <div className="flex items-center">
              <img
                src="/images/logos/mahimeet-logo.png"
                alt="Mahi Meet NX — Boisar, Palghar"
                className="h-8 sm:h-11 w-auto max-w-[34vw] sm:max-w-none object-contain rounded-sm"
              />
            </div>
          </a>

          {/* Desktop Navigation (unchanged >= 768px) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-gutter-lg sm:gap-gutter-xl"
          >
            <a
              href="#catalog"
              className="font-label text-label-lg text-on-surface-dark-elevated hover:text-champagne-gold transition-colors"
            >
              Collections
            </a>
            <a
              href="#catalog"
              className="font-label text-label-lg text-on-surface-dark-elevated hover:text-champagne-gold transition-colors"
            >
              Divisions
            </a>
            <a
              href="#showrooms"
              className="font-label text-label-lg text-on-surface-dark-elevated hover:text-champagne-gold transition-colors"
            >
              Showroom
            </a>
          </nav>

          {/* Mobile Hamburger Button (< 768px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden inline-flex items-center justify-center w-12 h-12 rounded-md border border-champagne-gold/40 text-champagne-gold hover:bg-champagne-gold/10 transition-colors cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              {mobileMenuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>

        {/* Mobile Hamburger Dropdown (< 768px) */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-champagne-gold/25 bg-[#161614] px-gutter-md py-gutter-sm flex flex-col gap-1"
          >
            <a
              href="#catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[48px] flex items-center px-gutter-sm rounded-md font-label text-label-lg text-on-surface-dark-elevated hover:bg-white/5 hover:text-champagne-gold transition-colors"
            >
              Collections
            </a>
            <a
              href="#catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[48px] flex items-center px-gutter-sm rounded-md font-label text-label-lg text-on-surface-dark-elevated hover:bg-white/5 hover:text-champagne-gold transition-colors"
            >
              Divisions
            </a>
            <a
              href="#showrooms"
              onClick={() => setMobileMenuOpen(false)}
              className="min-h-[48px] flex items-center px-gutter-sm rounded-md font-label text-label-lg text-on-surface-dark-elevated hover:bg-white/5 hover:text-champagne-gold transition-colors"
            >
              Showroom
            </a>
          </nav>
        )}
      </header>

      <main id="hero" className="min-h-dvh">
        {/* SECTION 1: HERO */}
        <section className="bg-surface pt-gutter-xl pb-section border-b border-outline-variant">
          <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
              <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
                <div className="inline-flex items-center gap-gutter-sm self-start rounded-full bg-secondary-container text-on-secondary-container border border-champagne-gold px-gutter-md py-gutter-xs">
                  <span
                    className="material-symbols-outlined text-body-md"
                    aria-hidden="true"
                  >
                    auto_awesome
                  </span>
                  <span className="font-label text-label-sm uppercase">
                    Everything You Need, Under One Roof
                  </span>
                </div>

                <h1 className="font-display text-[clamp(1.85rem,3.6vw,3rem)] leading-[1.15] tracking-tight text-on-surface text-balance">
                  Premium Tiles, Imported Slabs, Natural Stone &amp; Bathware —
                  Direct Retail &amp; Wholesale.
                </h1>

                <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
                  Explore India&apos;s leading architectural brands, handcrafted
                  terracotta art, and floor protection solutions under one roof.
                </p>

                <div className="flex flex-wrap items-center gap-gutter-md">
                  <a
                    href="#catalog"
                    className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-secondary text-on-secondary px-gutter-xl py-gutter-md font-label transition-transform duration-150 hover:scale-[1.02] shadow-md"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      grid_view
                    </span>
                    <span className="text-label-lg font-label">
                      Explore Divisions
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setVisitShowroom("turbhe");
                      setVisitModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-gutter-sm rounded-full border border-primary text-primary px-gutter-xl py-gutter-md font-label hover:bg-primary-container transition-colors cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true"
                    >
                      storefront
                    </span>
                    <span className="text-label-lg font-label">
                      Book Showroom Visit
                    </span>
                  </button>
                </div>
              </div>

              {/* Hero Motion-Trail Glimpses Frame */}
              <div className="lg:col-span-6">
                <GlimpsesHoverStage />
              </div>
            </div>

            {/* Verified Customer Trust Bar */}
            <div className="mt-gutter-xl grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-md flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-champagne-gold text-headline-md"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  star
                </span>
                <div className="flex flex-col">
                  <span className="font-mono text-mono-md text-on-surface font-semibold tabular-nums">
                    4.4 ★ Google Rating (138 Reviews)
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Shreemeet Enterprises, Turbhe
                  </span>
                </div>
              </div>
              <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-md flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-champagne-gold text-headline-md"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  verified
                </span>
                <div className="flex flex-col">
                  <span className="font-mono text-mono-md text-on-surface font-semibold tabular-nums">
                    5.0 ★ Google Rating
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Mahi Meet NX, Boisar
                  </span>
                </div>
              </div>
              <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-md flex items-center gap-gutter-md">
                <span
                  className="material-symbols-outlined text-primary text-headline-md"
                  aria-hidden="true"
                >
                  workspace_premium
                </span>
                <div className="flex flex-col">
                  <span className="font-title text-body-md font-semibold text-on-surface">
                    Authorised Trade Partner
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Roff, Tenax, Astral Bathware &amp; Top Tile Brands
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: 4 DIVISIONS (CLICK TO OPEN) */}
        <section
          id="catalog"
          className="py-section bg-surface-container-low border-b border-outline-variant"
        >
          <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm uppercase tracking-widest text-warning">
                Select a Division
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-display-lg text-on-surface">
                Explore Our Five Divisions
              </h2>
            </div>

            {/* 5 Main Category Blocks in One Line */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-gutter-md">
              {categories.map((cat) => {
                const isOpen = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(isOpen ? null : cat.slug);
                      setActiveSubcategory("all");
                      setActiveBrand("all");
                      setProducts([]);
                      setPage(1);
                      setSearchQuery("");
                    }}
                    className={`group relative h-44 min-w-0 rounded-lg overflow-hidden text-left border transition-all cursor-pointer shadow-md ${
                      isOpen
                        ? "border-2 border-champagne-gold ring-2 ring-champagne-gold/40"
                        : "border-champagne-gold/50 hover:border-champagne-gold"
                    }`}
                  >
                    <img
                      src={cat.backdropUrl}
                      alt={cat.name}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/30" />
                    <div className="relative z-10 h-full p-gutter-md flex flex-col justify-end gap-1">
                      <span className="self-start rounded-full bg-black/65 border border-champagne-gold/60 px-gutter-sm py-0.5 font-mono text-[10px] text-champagne-gold">
                        {cat.count > 0
                          ? `${cat.count} Products · Open`
                          : `${cat.subcategories.length} Subcategories`}
                      </span>
                      <h3 className="font-headline text-title-md text-white leading-tight">
                        {cat.name}
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-dark-elevated line-clamp-2 text-[12px] leading-snug">
                        {cat.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {uncategorisedMeta && uncategorisedMeta.count > 0 && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("uncategorised");
                    setActiveSubcategory("all");
                    setActiveBrand("all");
                    setProducts([]);
                    setPage(1);
                    setSearchQuery("");
                  }}
                  className="rounded-full border border-warning/60 bg-warning/10 px-gutter-md py-gutter-xs font-mono text-mono-sm text-warning cursor-pointer hover:bg-warning/20"
                >
                  Review Uncategorised ({uncategorisedMeta.count})
                </button>
              </div>
            )}

            {/* Expanded Category -> Subcategories -> Brands -> Products */}
            {activeCategory && (() => {
              const currentCat =
                activeCategory === "uncategorised"
                  ? uncategorisedMeta
                  : categories.find((c) => c.slug === activeCategory);
              const currentSub =
                activeSubcategory === "all"
                  ? null
                  : currentCat?.subcategories.find((s) => s.slug === activeSubcategory) ?? null;
              const availableBrands =
                currentSub && currentSub.brands.length > 0
                  ? currentSub.brands
                  : currentCat?.brands ?? [];

              return (
                <div className="rounded-xl bg-surface border border-champagne-gold/60 p-gutter-lg flex flex-col gap-gutter-lg shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-gutter-md border-b border-outline-variant pb-gutter-md">
                    <div>
                      <span className="font-mono text-mono-sm uppercase text-tertiary">
                        Category Catalog • {totalProducts} Items
                      </span>
                      <h3 className="font-headline text-headline-md text-on-surface">
                        {currentCat?.name ?? activeCategory}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-gutter-sm">
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setPage(1);
                        }}
                        placeholder="Search company, product, colour..."
                        className="rounded-full border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-xs font-body text-body-sm text-on-surface focus:border-primary focus:ring-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setActiveCategory(null)}
                        className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm hover:bg-surface-container cursor-pointer"
                      >
                        ← Close Category
                      </button>
                    </div>
                  </div>

                  {/* Step 1: Subcategories */}
                  {currentCat && currentCat.subcategories.length > 0 && (
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-mono text-mono-sm uppercase text-on-surface-variant">
                        Subcategories
                      </span>
                      <div
                        role="tablist"
                        aria-label="Subcategories"
                        className="flex flex-wrap items-center gap-gutter-xs"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={activeSubcategory === "all"}
                          onClick={() => {
                            setActiveSubcategory("all");
                            setActiveBrand("all");
                            setPage(1);
                          }}
                          className={`rounded-full px-gutter-md py-gutter-xs font-label text-label-sm cursor-pointer ${
                            activeSubcategory === "all"
                              ? "bg-primary text-on-primary"
                              : "bg-surface-container border border-outline-variant text-on-surface"
                          }`}
                        >
                          All ({currentCat.count})
                        </button>
                        {currentCat.subcategories.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            role="tab"
                            aria-selected={activeSubcategory === sub.slug}
                            onClick={() => {
                              setActiveSubcategory(sub.slug);
                              setActiveBrand("all");
                              setPage(1);
                            }}
                            className={`rounded-full px-gutter-md py-gutter-xs font-label text-label-sm cursor-pointer ${
                              activeSubcategory === sub.slug
                                ? "bg-primary text-on-primary"
                                : "bg-surface-container border border-outline-variant text-on-surface"
                            }`}
                          >
                            {sub.name} ({sub.count})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 2: Relevant Brands */}
                  {availableBrands.length > 0 && (
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <span className="font-mono text-mono-sm uppercase text-on-surface-variant mr-gutter-xs">
                        Brands:
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBrand("all");
                          setPage(1);
                        }}
                        className={`rounded-full px-gutter-md py-1 font-label text-label-sm cursor-pointer ${
                          activeBrand === "all"
                            ? "bg-secondary text-on-secondary"
                            : "bg-surface border border-outline-variant text-on-surface"
                        }`}
                      >
                        All Brands
                      </button>
                      {availableBrands.map((brand) => (
                        <button
                          key={brand}
                          type="button"
                          onClick={() => {
                            setActiveBrand(brand);
                            setPage(1);
                          }}
                          className={`rounded-full px-gutter-md py-1 font-label text-label-sm cursor-pointer ${
                            activeBrand === brand
                              ? "bg-secondary text-on-secondary"
                              : "bg-surface border border-outline-variant text-on-surface"
                          }`}
                        >
                          {brand}
                        </button>
                      ))}
                    </div>
                  )}

                  {loadingProducts && (
                    <p className="font-mono text-mono-sm text-on-surface-variant">
                      Loading products...
                    </p>
                  )}

                  {!loadingProducts && products.length === 0 ? (
                    <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg text-center">
                      <p className="font-body text-body-md text-on-surface-variant">
                        No products added to this category yet. Upload a catalogue PDF or add items to populate it automatically.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
                        {products.map((product) => (
                          <article
                            key={product.id}
                            className={`tilt-card rounded-md bg-surface border ${
                              product.featuredBorder
                                ? "border-champagne-gold"
                                : "border-outline-variant"
                            } overflow-hidden flex flex-col h-full shadow-sm`}
                          >
                            <div className="relative h-72 overflow-hidden bg-surface-container flex items-center justify-center p-2">
                              <img
                                src={product.imageUrl}
                                alt={product.title}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-contain"
                              />
                              <span
                                className={`${
                                  product.badgeTone === "tertiary"
                                    ? "bg-tertiary text-on-tertiary"
                                    : "bg-surface-dark text-champagne-gold"
                                } absolute top-3 left-3 rounded-sm px-gutter-sm py-gutter-xs font-mono text-mono-sm tabular-nums`}
                              >
                                {product.companyName || product.badge}
                              </span>
                            </div>
                            <div className="p-gutter-md flex flex-col gap-gutter-sm flex-1">
                              <span className="font-mono text-mono-sm text-tertiary">
                                {product.productType
                                  ? `${product.productType}${product.colour ? ` • ${product.colour}` : ""}`
                                  : product.colour || product.subtitle}
                              </span>
                              <h4 className="font-title text-body-md font-semibold text-on-surface">
                                {product.title}
                              </h4>
                              <p className="font-body text-body-sm text-on-surface-variant">
                                {product.description}
                              </p>
                              <div className="mt-auto pt-gutter-sm flex flex-wrap gap-gutter-xs">
                                <button
                                  type="button"
                                  onClick={() =>
                                    addQuoteItem({
                                      productId: product.id,
                                      name: product.quoteLabel,
                                    })
                                  }
                                  className="rounded-full bg-secondary text-on-secondary px-gutter-md py-gutter-xs font-label text-label-sm cursor-pointer"
                                >
                                  + Add to Enquiry
                                </button>
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>

                      {totalPages > 1 && (
                        <div className="flex items-center justify-between pt-gutter-md border-t border-outline-variant">
                          <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm disabled:opacity-40 cursor-pointer"
                          >
                            ← Previous
                          </button>
                          <span className="font-mono text-mono-sm text-on-surface-variant">
                            Page {page} of {totalPages}
                          </span>
                          <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="rounded-full border border-outline-variant px-gutter-md py-gutter-xs font-label text-label-sm disabled:opacity-40 cursor-pointer"
                          >
                            Next →
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })()}
          </div>
        </section>

        <BrandsSection />

        {/* SECTION 4: DUAL SHOWROOMS */}
        <section id="showrooms" className="py-section bg-surface">
          <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-section">
            {showrooms.map((showroom) => (
              <div
                key={showroom.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center"
              >
                {/* Left Info Column */}
                <div className="lg:col-span-6 min-w-0 flex flex-col gap-gutter-md">
                  <div className="flex flex-wrap items-center gap-gutter-md">
                    <img
                      src={showroom.logoUrl}
                      alt={showroom.name}
                      className="h-14 w-auto object-contain rounded-md border border-champagne-gold/40 shadow-xs shrink-0"
                    />
                    <div className="flex flex-col">
                      <span className="font-mono text-mono-sm uppercase tracking-widest text-warning">
                        {showroom.eyebrow}
                      </span>
                      <h3 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
                        {showroom.name}
                      </h3>
                    </div>
                  </div>

                  <p className="font-body text-body-md text-on-surface-variant">
                    {showroom.subtitle}
                  </p>

                  <div className="flex flex-col gap-gutter-sm">
                    <div className="rounded-lg bg-white border border-outline-variant/60 px-gutter-md py-gutter-md flex items-start gap-gutter-md shadow-xs">
                      <span
                        className="material-symbols-outlined text-error text-title-lg mt-0.5"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        location_on
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-title text-body-sm font-semibold text-on-surface">
                          Address
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {showroom.address}
                        </span>
                        <span className="font-mono text-mono-sm text-warning">
                          {showroom.addressHighlight}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-white border border-outline-variant/60 px-gutter-md py-gutter-md flex items-start gap-gutter-md shadow-xs">
                      <span
                        className="material-symbols-outlined text-on-surface-variant text-title-lg mt-0.5"
                        aria-hidden="true"
                      >
                        schedule
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-title text-body-sm font-semibold text-on-surface">
                          Store Hours
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant">
                          {showroom.hours}
                        </span>
                      </div>
                    </div>

                    <div className="rounded-lg bg-white border border-outline-variant/60 px-gutter-md py-gutter-md flex items-start gap-gutter-md shadow-xs">
                      <span
                        className="material-symbols-outlined text-champagne-gold text-title-lg mt-0.5"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                        aria-hidden="true"
                      >
                        star
                      </span>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-title text-body-sm font-semibold text-on-surface">
                          Customer Rating
                        </span>
                        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                          {showroom.rating}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-gutter-sm pt-gutter-xs">
                    <a
                      href={showroom.mapExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-secondary text-on-secondary px-gutter-lg py-gutter-sm font-label text-label-lg shadow-sm hover:opacity-95 transition-opacity"
                    >
                      Open in Google Maps
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setVisitShowroom(showroom.id);
                        setVisitModalOpen(true);
                      }}
                      className="rounded-full border border-on-surface bg-white text-on-surface px-gutter-lg py-gutter-sm font-label text-label-lg hover:bg-surface-container-low transition-colors cursor-pointer"
                    >
                      Schedule Showroom Visit
                    </button>
                  </div>
                </div>

                {/* Right Map Column */}
                <div className="lg:col-span-6 min-w-0">
                  <div className="rounded-xl overflow-hidden border border-outline-variant/70 shadow-lg bg-surface-container-low h-[280px] sm:h-[340px] lg:h-[400px]">
                    <iframe
                      title={`${showroom.name} Google Map`}
                      src={showroom.mapEmbedUrl}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-outline-variant bg-surface-container-low py-gutter-lg px-gutter-md lg:px-page-margin">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-body-sm text-on-surface-variant">
          <p className="font-body">
            © 2026 Shreemeet Enterprises &amp; Mahi Meet NX. All rights reserved.
          </p>
          <div className="flex items-center gap-gutter-md font-label">
            <a href="/privacy" className="hover:text-on-surface underline underline-offset-4">
              Privacy Policy
            </a>
            <a href="/terms" className="hover:text-on-surface underline underline-offset-4">
              Terms of Service
            </a>
          </div>
        </div>
      </footer>

      {/* FLOATING ENQUIRY LIST & PAGE-AWARE WHATSAPP BUTTONS (NO LOGIN) */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => setQuoteDrawerOpen(true)}
          aria-label="Open Enquiry List"
          className="min-h-[48px] inline-flex items-center gap-gutter-xs rounded-full bg-surface-dark text-champagne-gold border border-champagne-gold px-gutter-md py-gutter-xs font-label text-label-sm shadow-xl hover:bg-black transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            shopping_basket
          </span>
          <span>Enquiry List</span>
          <span className="rounded-full bg-champagne-gold text-obsidian-slate px-2 py-0.5 font-mono text-mono-sm font-semibold tabular-nums">
            {quoteItems.reduce((sum, i) => sum + i.quantity, 0)}
          </span>
        </button>

        <a
          href={`https://wa.me/918779874674?text=${encodeURIComponent(
            activeCategory === "handmade-products"
              ? "Hello Shreemeet Enterprises! I am interested in your Handmade Products & sculptures."
              : activeCategory === "bathroom-accessories"
                ? "Hello Shreemeet Enterprises! I am interested in your Bathroom Accessories collection."
                : activeCategory === "sanitaryware-bath-fittings"
                  ? "Hello Shreemeet Enterprises! I am interested in your Sanitaryware & Bath Fittings collection."
                  : activeCategory === "tiles"
                    ? "Hello Shreemeet Enterprises! I need information about your Tiles collection."
                    : activeCategory === "natural-stone-mosaics"
                      ? "Hello Shreemeet Enterprises! I need information about your Natural Stone & Mosaics."
                      : "Hello Shreemeet Enterprises! I would like to discuss your collections and materials.",
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="min-h-[48px] inline-flex items-center gap-gutter-xs rounded-full bg-[#25D366] text-obsidian-slate px-gutter-md py-gutter-xs font-label text-label-sm font-semibold shadow-xl hover:brightness-95 transition-all"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            chat
          </span>
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      </div>

      <QuoteDrawer
        open={quoteDrawerOpen}
        items={quoteItems}
        onClose={() => setQuoteDrawerOpen(false)}
        onUpdateQty={updateQuoteQty}
        onRemoveItem={removeQuoteItem}
        onClearItems={() => setQuoteItems([])}
      />

      <VisitModal
        open={visitModalOpen}
        initialShowroom={visitShowroom}
        onClose={() => setVisitModalOpen(false)}
      />
    </>
  );
}
