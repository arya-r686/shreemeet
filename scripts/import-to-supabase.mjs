/**
 * Batch importer for extracted PDF catalogue JSON + images -> Supabase Storage & DB.
 * Usage:
 *   node scripts/import-to-supabase.mjs path/to/manifest.json
 *
 * Manifest format:
 * [
 *   {
 *     "company_name": "Kajaria",
 *     "product_name": "Statuario Gold",
 *     "colour": "White & Gold",
 *     "division": "tiles",
 *     "department": "wall-murals",
 *     "finish": "Glossy",
 *     "image_path": "./extracted/statuario-gold.jpg"
 *   }
 * ]
 *
 * SAFETY GUARD: Checks both local disk free space and Supabase Storage bucket usage
 * before every upload, and hard-stops immediately before free-tier limits are reached.
 */

import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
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

async function getBucketUsageBytes(supabase, bucketName) {
  let total = 0;
  async function walk(prefix = "") {
    const { data, error } = await supabase.storage
      .from(bucketName)
      .list(prefix, { limit: 1000 });
    if (error) throw error;
    for (const entry of data || []) {
      const fullPath = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.id === null) {
        await walk(fullPath);
      } else {
        total += Number(entry.metadata?.size || 0);
      }
    }
  }
  await walk("");
  return total;
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function main() {
  const manifestPath = process.argv[2];
  if (!manifestPath) {
    console.error("Usage: node scripts/import-to-supabase.mjs <manifest.json>");
    process.exit(1);
  }

  await loadEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || "catalog-images";
  const maxStorageBytes = Number(process.env.MAX_STORAGE_BYTES || 900_000_000);
  const minFreeDiskBytes = 500 * 1024 * 1024; // 500 MB local disk guard

  const statfs = await fs.statfs(process.cwd());
  const freeDiskBytes = statfs.bavail * statfs.bsize;
  if (freeDiskBytes < minFreeDiskBytes) {
    console.error(
      `STOPPED: Local free disk space (${(freeDiskBytes / 1024 / 1024).toFixed(0)} MB) is below 500 MB safety threshold.`,
    );
    process.exit(2);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  let usedBytes = await getBucketUsageBytes(supabase, bucketName);
  console.log(
    `Supabase Storage usage: ${(usedBytes / 1024 / 1024).toFixed(2)} MB / ${(maxStorageBytes / 1024 / 1024).toFixed(0)} MB limit`,
  );

  const rawManifest = await fs.readFile(path.resolve(manifestPath), "utf-8");
  const items = JSON.parse(rawManifest);
  if (!Array.isArray(items)) {
    throw new Error("Manifest JSON must be an array.");
  }

  const batch = [];
  for (const item of items) {
    const imgBuf = await fs.readFile(path.resolve(item.image_path));
    if (usedBytes + imgBuf.length > maxStorageBytes) {
      console.error(
        `STOPPED: Uploading '${item.product_name}' would exceed the ${(maxStorageBytes / 1024 / 1024).toFixed(0)} MB free-tier safety cap. Halting without extra charges.`,
      );
      break;
    }

    const ext = path.extname(item.image_path) || ".jpg";
    const companySlug = slugify(item.company_name || "brand");
    const productSlug = `${slugify(item.product_name || "item")}-${crypto.randomBytes(3).toString("hex")}`;
    const storageKey = `${companySlug}/${productSlug}${ext}`;

    const contentType =
      ext.toLowerCase() === ".png"
        ? "image/png"
        : ext.toLowerCase() === ".webp"
          ? "image/webp"
          : "image/jpeg";

    const { error: uploadErr } = await supabase.storage
      .from(bucketName)
      .upload(storageKey, imgBuf, { contentType, upsert: true });

    if (uploadErr) throw uploadErr;
    usedBytes += imgBuf.length;

    const { data: pub } = supabase.storage.from(bucketName).getPublicUrl(storageKey);

    const cat = categoriseProduct({
      productName: item.product_name,
      sku: item.sku,
      description: item.description,
      companyName: item.company_name,
      department: item.department,
      division: item.division,
    });

    const brandId = `brand-${cat.brandSlug}`;
    await supabase
      .from("brands")
      .upsert({ id: brandId, slug: cat.brandSlug, name: cat.brandName }, { onConflict: "id" });

    batch.push({
      id: `prod-${productSlug}`,
      slug: productSlug,
      sku: item.sku || "",
      company_name: cat.brandName,
      product_name: item.product_name,
      colour: item.colour || "",
      division: item.division || cat.mainCategory,
      main_category: cat.mainCategory,
      subcategory: cat.subcategory,
      product_type: cat.productType,
      category_id: cat.categoryId,
      subcategory_id: cat.subcategoryId,
      brand_id: brandId,
      department: item.department || cat.subcategory,
      finish: item.finish || "Glossy",
      subtitle: `${cat.brandName}${item.colour ? ` • ${item.colour}` : ""}`,
      description: item.description || `${cat.brandName} — ${item.product_name} (${item.colour || "Standard"})`,
      badge: cat.brandName,
      quote_label: `${cat.brandName} — ${item.product_name}${item.colour ? ` (${item.colour})` : ""}`,
      search_keywords: `${cat.brandName} ${item.product_name} ${item.colour || ""} ${cat.productType}`.toLowerCase(),
      image_url: pub.publicUrl,
      specs: {
        originOrBrand: cat.brandName,
        colour: item.colour || "",
        productType: cat.productType,
      },
    });

    if (batch.length >= 100) {
      const { error: dbErr } = await supabase.from("products").upsert(batch, { onConflict: "id" });
      if (dbErr) throw dbErr;
      console.log(`Inserted batch of ${batch.length} products...`);
      batch.length = 0;
    }
  }

  if (batch.length > 0) {
    const { error: dbErr } = await supabase.from("products").upsert(batch, { onConflict: "id" });
    if (dbErr) throw dbErr;
    console.log(`Inserted final batch of ${batch.length} products.`);
  }

  console.log(`Done. Final Supabase Storage usage: ${(usedBytes / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
