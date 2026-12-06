import { getSupabaseAdmin } from "@/lib/supabase";

let migrationChecked = false;
let migrationInFlight: Promise<void> | null = null;

const CANONICAL_DIVISIONS = [
  {
    id: "cat-tiles",
    slug: "tiles",
    name: "Tiles",
    parent_id: null,
    description: "Porcelain Slabs, GVT, Moroccan & Designer Floor/Wall Tiles",
    backdrop_url: "/images/covers/tiles-cover.jpg",
    sort_order: 1,
  },
  {
    id: "cat-sanitaryware-bath",
    slug: "sanitaryware-bath-fittings",
    name: "Sanitaryware & Bath Fittings",
    parent_id: null,
    description:
      "Wash Basins, Wall Hung & One Piece Toilets, Mixers, Rain Showers & Bathroom Accessories",
    backdrop_url: "/images/covers/sanitaryware-cover.jpg",
    sort_order: 2,
  },
  {
    id: "cat-exclusive-products",
    slug: "exclusive-products",
    name: "Exclusive Products",
    parent_id: null,
    description:
      "Handmade Mosaics, Wekarigar Terracotta Reliefs, Sculptures & Natural Stone Products",
    backdrop_url: "/images/covers/exclusive-products-cover.jpg",
    sort_order: 3,
  },
  {
    id: "cat-adhesives-protection",
    slug: "adhesives-protection-sheets",
    name: "Adhesives & Protection Sheets",
    parent_id: null,
    description:
      "High-Bond Tile Adhesives, Epoxy Grouts, Waterproofing & Surface Protection Sheets",
    backdrop_url: "/images/covers/stone-mosaics-cover.jpg",
    sort_order: 4,
  },
  {
    id: "cat-paints-emulsions",
    slug: "paints-emulsions",
    name: "Paints & Emulsions",
    parent_id: null,
    description:
      "Architectural Interior & Exterior Emulsions, Primers, Textures & Protective Coatings",
    backdrop_url: "/images/covers/accessories-cover.jpg",
    sort_order: 5,
  },
];

const NEW_SUBCATEGORIES = [
  {
    id: "sub-bathroom-accessories",
    slug: "bathroom-accessories",
    name: "Bathroom Accessories",
    parent_id: "cat-sanitaryware-bath",
    description:
      "Soap Dishes, Towel Racks, Dispensers, Mirrors, Shelves & Hooks",
    backdrop_url: "/images/covers/accessories-cover.jpg",
    sort_order: 3,
  },
  {
    id: "sub-waterproofing-sheets",
    slug: "adhesives-protection",
    name: "Tile Adhesives & Protection Sheets",
    parent_id: "cat-adhesives-protection",
    description:
      "High-Bond Tile Adhesives, Epoxy Grouts, Waterproofing & Floor Protection",
    backdrop_url: "",
    sort_order: 1,
  },
  {
    id: "sub-interior-exterior-paints",
    slug: "interior-exterior-paints",
    name: "Interior & Exterior Emulsions",
    parent_id: "cat-paints-emulsions",
    description:
      "Architectural Emulsions, Primers, Textures & Protective Coatings",
    backdrop_url: "",
    sort_order: 1,
  },
  {
    id: "sub-interior-emulsion",
    slug: "interior-emulsion",
    name: "Interior Emulsion",
    parent_id: "cat-paints-emulsions",
    description: "Luxury & Acrylic Interior Wall Emulsions",
    backdrop_url: "",
    sort_order: 2,
  },
  {
    id: "sub-exterior-emulsion",
    slug: "exterior-emulsion",
    name: "Exterior Emulsion",
    parent_id: "cat-paints-emulsions",
    description: "Weatherproof & PU-Fortified Exterior Wall Emulsions",
    backdrop_url: "",
    sort_order: 3,
  },
  {
    id: "sub-primer",
    slug: "primer",
    name: "Primer",
    parent_id: "cat-paints-emulsions",
    description: "PU & Water-Based Interior & Exterior Primers",
    backdrop_url: "",
    sort_order: 4,
  },
  {
    id: "sub-distemper",
    slug: "distemper",
    name: "Distemper",
    parent_id: "cat-paints-emulsions",
    description: "Acrylic & Economy Interior Distempers",
    backdrop_url: "",
    sort_order: 5,
  },
  {
    id: "sub-waterproofing",
    slug: "waterproofing",
    name: "Waterproofing",
    parent_id: "cat-paints-emulsions",
    description: "Terrace, Roof & Exterior Waterproofing Solutions",
    backdrop_url: "",
    sort_order: 6,
  },
  {
    id: "sub-putty",
    slug: "putty",
    name: "Putty",
    parent_id: "cat-paints-emulsions",
    description: "Cement-Based, Rustic Texture & Acrylic Wall Putty",
    backdrop_url: "",
    sort_order: 7,
  },
];

async function runMigration(): Promise<void> {
  const supabase = getSupabaseAdmin();

  const { data: existing } = await supabase
    .from("categories")
    .select("slug, backdrop_url")
    .is("parent_id", null);

  const slugs = new Set((existing ?? []).map((r) => r.slug as string));
  const exclusiveRow = (existing ?? []).find(
    (r) => r.slug === "exclusive-products",
  );
  const needsCoverSync =
    exclusiveRow?.backdrop_url !== "/images/covers/exclusive-products-cover.jpg";

  const needsMigration =
    needsCoverSync ||
    !slugs.has("exclusive-products") ||
    !slugs.has("adhesives-protection-sheets") ||
    !slugs.has("paints-emulsions") ||
    slugs.has("bathroom-accessories") ||
    slugs.has("handmade-products") ||
    slugs.has("natural-stone-mosaics") ||
    slugs.has("other");

  if (!needsMigration) {
    migrationChecked = true;
    return;
  }

  await supabase
    .from("categories")
    .upsert(CANONICAL_DIVISIONS, { onConflict: "id" });

  await supabase
    .from("categories")
    .upsert(NEW_SUBCATEGORIES, { onConflict: "id" });

  // Merge Bathroom Accessories -> Sanitaryware & Bath Fittings
  await supabase
    .from("categories")
    .update({ parent_id: "cat-sanitaryware-bath" })
    .eq("parent_id", "cat-accessories");

  await supabase
    .from("products")
    .update({
      main_category: "sanitaryware-bath-fittings",
      category_id: "cat-sanitaryware-bath",
      division: "sanitaryware-bath-fittings",
    })
    .in("main_category", ["bathroom-accessories"]);

  // Merge Handmade Products & Natural Stone -> Exclusive Products
  await supabase
    .from("categories")
    .update({ parent_id: "cat-exclusive-products" })
    .in("parent_id", ["cat-handmade", "cat-stone-mosaics"]);

  await supabase
    .from("products")
    .update({
      main_category: "exclusive-products",
      category_id: "cat-exclusive-products",
      division: "exclusive-products",
    })
    .in("main_category", ["handmade-products", "natural-stone-mosaics"]);

  // Reassign Adhesives & Protection Sheets
  await supabase
    .from("categories")
    .update({ parent_id: "cat-adhesives-protection" })
    .eq("slug", "adhesives-protection");

  await supabase
    .from("products")
    .update({
      main_category: "adhesives-protection-sheets",
      category_id: "cat-adhesives-protection",
      division: "adhesives-protection-sheets",
    })
    .eq("subcategory", "adhesives-protection");

  // Delete obsolete top-level divisions
  await supabase
    .from("categories")
    .delete()
    .in("slug", [
      "bathroom-accessories",
      "handmade-products",
      "natural-stone-mosaics",
      "other",
    ])
    .is("parent_id", null);

  migrationChecked = true;
}

export async function ensureFiveDivisionsMigrated(): Promise<void> {
  if (migrationChecked) return;
  if (!migrationInFlight) {
    migrationInFlight = runMigration().finally(() => {
      migrationInFlight = null;
    });
  }
  await migrationInFlight;
}
