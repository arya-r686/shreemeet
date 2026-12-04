import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { categoriseProduct } from "../src/lib/categoriser.ts";

async function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  const raw = await fs.readFile(envPath, "utf-8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

async function main() {
  await loadEnv();
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  );

  const { data: products, error } = await supabase
    .from("products")
    .select("id, product_name, sku, description, company_name, department, division, search_keywords")
    .limit(5000);
  if (error) throw error;

  const brandRows = new Map();
  const updates = [];
  const summary = {};

  for (const p of products ?? []) {
    const cat = categoriseProduct({
      productName: p.product_name,
      sku: p.sku,
      description: p.description,
      companyName: p.company_name,
      department: p.department,
      division: p.division,
      searchKeywords: p.search_keywords,
    });

    const brandId = `brand-${cat.brandSlug}`;
    brandRows.set(brandId, {
      id: brandId,
      slug: cat.brandSlug,
      name: cat.brandName,
    });

    updates.push({
      id: p.id,
      main_category: cat.mainCategory,
      subcategory: cat.subcategory,
      product_type: cat.productType,
      category_id: cat.categoryId,
      subcategory_id: cat.subcategoryId,
      brand_id: brandId,
    });

    const key = `${cat.mainCategory} > ${cat.subcategory} (${cat.productType})`;
    summary[key] = (summary[key] || 0) + 1;
  }

  if (brandRows.size > 0) {
    const { error: bErr } = await supabase
      .from("brands")
      .upsert(Array.from(brandRows.values()), { onConflict: "id" });
    if (bErr) throw bErr;
  }

  for (let i = 0; i < updates.length; i += 100) {
    const chunk = updates.slice(i, i + 100);
    for (const row of chunk) {
      const { error: uErr } = await supabase
        .from("products")
        .update({
          main_category: row.main_category,
          subcategory: row.subcategory,
          product_type: row.product_type,
          category_id: row.category_id,
          subcategory_id: row.subcategory_id,
          brand_id: row.brand_id,
        })
        .eq("id", row.id);
      if (uErr) throw uErr;
    }
  }

  console.log(`Backfilled ${updates.length} products:`);
  for (const [k, v] of Object.entries(summary).sort()) {
    console.log(`  ${k}: ${v}`);
  }
}

main().catch((err) => {
  console.error("Backfill failed:", err);
  process.exit(1);
});
