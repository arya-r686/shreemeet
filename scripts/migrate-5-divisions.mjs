/**
 * Idempotent migration script to restructure divisions/categories into
 * the exact 5 canonical divisions:
 *   1. Tiles (tiles)
 *   2. Sanitaryware & Bath Fittings (sanitaryware-bath-fittings) [merges Bathroom Accessories]
 *   3. Exclusive Products (exclusive-products) [merges Handmade Products + Natural Stone & Mosaics]
 *   4. Adhesives & Protection Sheets (adhesives-protection-sheets)
 *   5. Paints & Emulsions (paints-emulsions)
 *
 * Run: node --env-file=.env.local scripts/migrate-5-divisions.mjs
 */

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false },
});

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
    backdrop_url: "/images/products/15-wekarigar-facade-grid-9x13.jpg",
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
];

async function run() {
  console.log("1. Upserting 5 canonical divisions...");
  const { error: divErr } = await supabase
    .from("categories")
    .upsert(CANONICAL_DIVISIONS, { onConflict: "id" });
  if (divErr) throw divErr;

  console.log("2. Ensuring merged subcategories exist...");
  const { error: subErr } = await supabase
    .from("categories")
    .upsert(NEW_SUBCATEGORIES, { onConflict: "id" });
  if (subErr) throw subErr;

  console.log("3. Reassigning Bathroom Accessories -> Sanitaryware & Bath Fittings...");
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

  console.log("4. Reassigning Handmade & Natural Stone -> Exclusive Products...");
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

  console.log("5. Reassigning Adhesives & Protection Sheets...");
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

  console.log("6. Deleting obsolete division rows...");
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

  // Verify final division count
  const { data: finalDivs, error: verErr } = await supabase
    .from("categories")
    .select("id, slug, name, sort_order")
    .is("parent_id", null)
    .neq("slug", "uncategorised")
    .order("sort_order", { ascending: true });
  if (verErr) throw verErr;

  console.log("Final Divisions:", JSON.stringify(finalDivs, null, 2));
}

run().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
