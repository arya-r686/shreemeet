import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "catalog-images";
const MAX_STORAGE_BYTES = Number(process.env.MAX_STORAGE_BYTES || "900000000");

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const IMAGE_DIR = path.resolve(process.cwd(), "public/images/basil-paints");

const SUBCATEGORIES = [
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

const PRODUCTS = [
  // Interior Emulsion (6)
  {
    id: "prod-basil-awesome-shine",
    slug: "basil-paints-awesome-shine",
    sku: "BASIL-IE-AWESOME-SHINE",
    product_name: "AWESOME SHINE",
    subtitle: "Luxury Emulsion",
    subcategory: "interior-emulsion",
    subcategory_id: "sub-interior-emulsion",
    product_type: "Interior Emulsion",
    finish: "High Sheen",
    description: "High-sheen luxury interior emulsion formulated for rich colour depth, smooth finish, and long-lasting washability on interior walls.",
    badge: "LUXURY",
    badge_tone: "premium",
  },
  {
    id: "prod-basil-awesome-matte",
    slug: "basil-paints-awesome-matte",
    sku: "BASIL-IE-AWESOME-MATTE",
    product_name: "AWESOME MATTE",
    subtitle: "Luxury Emulsion",
    subcategory: "interior-emulsion",
    subcategory_id: "sub-interior-emulsion",
    product_type: "Interior Emulsion",
    finish: "Smooth Matte",
    description: "Smooth matte luxury interior emulsion delivering an elegant non-reflective finish with superior coverage and stain resistance.",
    badge: "LUXURY",
    badge_tone: "premium",
  },
  {
    id: "prod-basil-awesome",
    slug: "basil-paints-awesome",
    sku: "BASIL-IE-AWESOME",
    product_name: "AWESOME",
    subtitle: "Luxury Emulsion",
    subcategory: "interior-emulsion",
    subcategory_id: "sub-interior-emulsion",
    product_type: "Interior Emulsion",
    finish: "Luxury Finish",
    description: "Premium luxury interior emulsion offering vibrant shade retention, velvety smoothness, and durable everyday protection.",
    badge: "LUXURY",
    badge_tone: "premium",
  },
  {
    id: "prod-basil-super-smart",
    slug: "basil-paints-super-smart",
    sku: "BASIL-IE-SUPER-SMART",
    product_name: "SUPER SMART",
    subtitle: "Emulsion",
    subcategory: "interior-emulsion",
    subcategory_id: "sub-interior-emulsion",
    product_type: "Interior Emulsion",
    finish: "Smooth Sheen",
    description: "Smooth interior emulsion engineered for bright indoor spaces with dependable hiding power and easy maintenance.",
    badge: "INTERIOR",
    badge_tone: "default",
  },
  {
    id: "prod-basil-super",
    slug: "basil-paints-super",
    sku: "BASIL-IE-SUPER",
    product_name: "SUPER",
    subtitle: "Acrylic Emulsion",
    subcategory: "interior-emulsion",
    subcategory_id: "sub-interior-emulsion",
    product_type: "Interior Emulsion",
    finish: "Acrylic Smooth",
    description: "Acrylic interior emulsion providing clean, uniform wall coverage and reliable durability for residential and commercial interiors.",
    badge: "INTERIOR",
    badge_tone: "default",
  },
  {
    id: "prod-basil-pride",
    slug: "basil-paints-pride",
    sku: "BASIL-IE-PRIDE",
    product_name: "PRIDE",
    subtitle: "Acrylic Emulsion",
    subcategory: "interior-emulsion",
    subcategory_id: "sub-interior-emulsion",
    product_type: "Interior Emulsion",
    finish: "Acrylic Matte",
    description: "Value-driven acrylic interior emulsion offering neat finish, good opacity, and consistent colour performance.",
    badge: "INTERIOR",
    badge_tone: "default",
  },

  // Exterior Emulsion (7)
  {
    id: "prod-basil-sp-exterior-emulsion",
    slug: "basil-paints-sp-exterior-emulsion",
    sku: "BASIL-EE-SP",
    product_name: "S&P Exterior Emulsion",
    subtitle: "Smart & Protect Water Based PU Emulsion",
    subcategory: "exterior-emulsion",
    subcategory_id: "sub-exterior-emulsion",
    product_type: "Exterior Emulsion",
    finish: "PU Weatherproof",
    description: "Smart & Protect water-based polyurethane-fortified exterior emulsion built for extreme UV, rain, and dust resistance.",
    badge: "PU SHIELD",
    badge_tone: "premium",
  },
  {
    id: "prod-basil-eco",
    slug: "basil-paints-eco",
    sku: "BASIL-EE-ECO",
    product_name: "ECO",
    subtitle: "Acrylic Emulsion High Sheen",
    subcategory: "exterior-emulsion",
    subcategory_id: "sub-exterior-emulsion",
    product_type: "Exterior Emulsion",
    finish: "High Sheen",
    description: "High-sheen acrylic exterior emulsion delivering rich facade brilliance, anti-algal protection, and lasting weather resistance.",
    badge: "HIGH SHEEN",
    badge_tone: "premium",
  },
  {
    id: "prod-basil-topper",
    slug: "basil-paints-topper",
    sku: "BASIL-EE-TOPPER",
    product_name: "TOPPER",
    subtitle: "Weatherproof Exterior Emulsion",
    subcategory: "exterior-emulsion",
    subcategory_id: "sub-exterior-emulsion",
    product_type: "Exterior Emulsion",
    finish: "Weatherproof",
    description: "Weatherproof exterior emulsion engineered to shield exterior masonry against monsoon moisture, peeling, and sun fading.",
    badge: "EXTERIOR",
    badge_tone: "default",
  },
  {
    id: "prod-basil-vpearl",
    slug: "basil-paints-vpearl",
    sku: "BASIL-EE-VPEARL",
    product_name: "VPEARL",
    subtitle: "Weatherproof Exterior Emulsion",
    subcategory: "exterior-emulsion",
    subcategory_id: "sub-exterior-emulsion",
    product_type: "Exterior Emulsion",
    finish: "Pearl Sheen",
    description: "Weatherproof exterior emulsion with a subtle pearl finish that resists dirt pickup and harsh outdoor climates.",
    badge: "EXTERIOR",
    badge_tone: "default",
  },
  {
    id: "prod-basil-vsmart",
    slug: "basil-paints-vsmart",
    sku: "BASIL-EE-VSMART",
    product_name: "VSMART",
    subtitle: "Exterior Emulsion",
    subcategory: "exterior-emulsion",
    subcategory_id: "sub-exterior-emulsion",
    product_type: "Exterior Emulsion",
    finish: "Smooth Exterior",
    description: "Dependable exterior emulsion offering bright colour retention and balanced protection against outdoor weathering.",
    badge: "EXTERIOR",
    badge_tone: "default",
  },
  {
    id: "prod-basil-vshine",
    slug: "basil-paints-vshine",
    sku: "BASIL-EE-VSHINE",
    product_name: "VSHINE",
    subtitle: "Exterior Emulsion",
    subcategory: "exterior-emulsion",
    subcategory_id: "sub-exterior-emulsion",
    product_type: "Exterior Emulsion",
    finish: "Sheen",
    description: "Exterior emulsion formulated for a clean sheen finish with strong adhesion on exterior plaster and concrete surfaces.",
    badge: "EXTERIOR",
    badge_tone: "default",
  },
  {
    id: "prod-basil-power",
    slug: "basil-paints-power",
    sku: "BASIL-EE-POWER",
    product_name: "POWER",
    subtitle: "Exterior Emulsion",
    subcategory: "exterior-emulsion",
    subcategory_id: "sub-exterior-emulsion",
    product_type: "Exterior Emulsion",
    finish: "Matte Exterior",
    description: "Economical exterior emulsion delivering reliable outdoor wall coverage and protection against everyday weather exposure.",
    badge: "EXTERIOR",
    badge_tone: "default",
  },

  // Primer (7)
  {
    id: "prod-basil-sp-primer",
    slug: "basil-paints-sp-primer",
    sku: "BASIL-PR-SP",
    product_name: "S&P Primer",
    subtitle: "PU Based Exterior & Interior Primer",
    subcategory: "primer",
    subcategory_id: "sub-primer",
    product_type: "Primer",
    finish: "PU Basecoat",
    description: "Polyurethane-based exterior and interior primer providing high alkali resistance, deep penetration, and superior topcoat adhesion.",
    badge: "PU PRIMER",
    badge_tone: "premium",
  },
  {
    id: "prod-basil-super-xt",
    slug: "basil-paints-super-xt",
    sku: "BASIL-PR-SUPER-XT",
    product_name: "SUPER-XT",
    subtitle: "Exterior Water Based Primer",
    subcategory: "primer",
    subcategory_id: "sub-primer",
    product_type: "Primer",
    finish: "Matte Basecoat",
    description: "Exterior water-based primer engineered to seal porous exterior masonry and enhance durability of weatherproof topcoats.",
    badge: "PRIMER",
    badge_tone: "default",
  },
  {
    id: "prod-basil-true-bond",
    slug: "basil-paints-true-bond",
    sku: "BASIL-PR-TRUE-BOND",
    product_name: "TRUE BOND",
    subtitle: "Exterior & Interior Water Based Primer",
    subcategory: "primer",
    subcategory_id: "sub-primer",
    product_type: "Primer",
    finish: "Matte Basecoat",
    description: "Dual-purpose exterior and interior water-based primer delivering strong bonding and uniform surface sealing.",
    badge: "PRIMER",
    badge_tone: "default",
  },
  {
    id: "prod-basil-u-coat",
    slug: "basil-paints-u-coat",
    sku: "BASIL-PR-U-COAT",
    product_name: "U-COAT",
    subtitle: "Exterior & Interior Water Based Primer",
    subcategory: "primer",
    subcategory_id: "sub-primer",
    product_type: "Primer",
    finish: "Matte Basecoat",
    description: "Water-based exterior and interior primer formulated for high opacity, easy brushability, and reduced topcoat consumption.",
    badge: "PRIMER",
    badge_tone: "default",
  },
  {
    id: "prod-basil-golden",
    slug: "basil-paints-golden",
    sku: "BASIL-PR-GOLDEN",
    product_name: "GOLDEN",
    subtitle: "Exterior & Interior Water Based Primer",
    subcategory: "primer",
    subcategory_id: "sub-primer",
    product_type: "Primer",
    finish: "Matte Basecoat",
    description: "Versatile exterior and interior water-based primer offering smooth sealing and dependable alkali protection.",
    badge: "PRIMER",
    badge_tone: "default",
  },
  {
    id: "prod-basil-plus",
    slug: "basil-paints-plus",
    sku: "BASIL-PR-PLUS",
    product_name: "PLUS",
    subtitle: "Water Based Primer",
    subcategory: "primer",
    subcategory_id: "sub-primer",
    product_type: "Primer",
    finish: "Matte Basecoat",
    description: "Interior water-based primer designed to prepare plastered walls with even absorption before emulsion application.",
    badge: "PRIMER",
    badge_tone: "default",
  },
  {
    id: "prod-basil-star",
    slug: "basil-paints-star",
    sku: "BASIL-PR-STAR",
    product_name: "STAR",
    subtitle: "Primer",
    subcategory: "primer",
    subcategory_id: "sub-primer",
    product_type: "Primer",
    finish: "Matte Basecoat",
    description: "Standard exterior and interior primer providing reliable base preparation for acrylic emulsions and distempers.",
    badge: "PRIMER",
    badge_tone: "default",
  },

  // Distemper (2)
  {
    id: "prod-basil-santoor",
    slug: "basil-paints-santoor",
    sku: "BASIL-DT-SANTOOR",
    product_name: "SANTOOR",
    subtitle: "Acrylic Distemper",
    subcategory: "distemper",
    subcategory_id: "sub-distemper",
    product_type: "Distemper",
    finish: "Matte Acrylic",
    description: "Washable acrylic distemper offering smooth matte aesthetics, good whiteness, and durable interior wall performance.",
    badge: "DISTEMPER",
    badge_tone: "default",
  },
  {
    id: "prod-basil-super-star",
    slug: "basil-paints-super-star",
    sku: "BASIL-DT-SUPER-STAR",
    product_name: "SUPER STAR",
    subtitle: "Distemper",
    subcategory: "distemper",
    subcategory_id: "sub-distemper",
    product_type: "Distemper",
    finish: "Matte",
    description: "Economical interior distemper formulated for clean matte coverage across plastered ceilings and interior walls.",
    badge: "DISTEMPER",
    badge_tone: "default",
  },

  // Waterproofing (1)
  {
    id: "prod-basil-damp-protect",
    slug: "basil-paints-damp-protect",
    sku: "BASIL-WP-DAMP-PROTECT",
    product_name: "DAMP PROTECT",
    subtitle: "Waterproofing Solution",
    subcategory: "waterproofing",
    subcategory_id: "sub-waterproofing",
    product_type: "Waterproofing",
    finish: "Elastomeric Membrane",
    description: "Fibre-reinforced elastomeric waterproofing solution for terraces, roofs, and damp-prone exterior walls to prevent seepage and efflorescence.",
    badge: "WATERPROOF",
    badge_tone: "premium",
  },

  // Putty (3)
  {
    id: "prod-basil-ultra",
    slug: "basil-paints-ultra",
    sku: "BASIL-PT-ULTRA",
    product_name: "ULTRA",
    subtitle: "Exterior & Interior Cement Based Putty",
    subcategory: "putty",
    subcategory_id: "sub-putty",
    product_type: "Putty",
    finish: "Ultra Smooth",
    description: "White cement-based exterior and interior wall putty delivering a strong, water-resistant, ultra-smooth base before painting.",
    badge: "PUTTY",
    badge_tone: "default",
  },
  {
    id: "prod-basil-anvi",
    slug: "basil-paints-anvi",
    sku: "BASIL-PT-ANVI",
    product_name: "ANVI",
    subtitle: "Rustic Texture Putty",
    subcategory: "putty",
    subcategory_id: "sub-putty",
    product_type: "Putty",
    finish: "Rustic Texture",
    description: "Exterior and interior rustic texture putty crafted for architectural feature walls with durable Weather-resistant relief patterns.",
    badge: "TEXTURE",
    badge_tone: "premium",
  },
  {
    id: "prod-basil-polymer-putty",
    slug: "basil-paints-polymer-putty",
    sku: "BASIL-PT-POLYMER",
    product_name: "POLYMER PUTTY",
    subtitle: "Acrylic Wall Putty",
    subcategory: "putty",
    subcategory_id: "sub-putty",
    product_type: "Putty",
    finish: "Silky Smooth",
    description: "Ready-to-use interior acrylic polymer wall putty providing superior adhesion, pinhole filling, and a silky smooth substrate.",
    badge: "PUTTY",
    badge_tone: "default",
  },
];

async function getBucketUsageBytes(prefix = "") {
  let total = 0;
  const { data, error } = await supabase.storage.from(BUCKET).list(prefix, { limit: 1000 });
  if (error || !data) return 0;
  for (const item of data) {
    if (item.id === null) {
      total += await getBucketUsageBytes(prefix ? `${prefix}/${item.name}` : item.name);
    } else if (item.metadata && typeof item.metadata.size === "number") {
      total += item.metadata.size;
    }
  }
  return total;
}

async function main() {
  console.log(`Starting Basil Paints import (${PRODUCTS.length} products)...`);

  // 1. Check storage quota
  const currentBytes = await getBucketUsageBytes();
  let uploadBytes = 0;
  for (const p of PRODUCTS) {
    const filePath = path.join(IMAGE_DIR, `${p.slug}.png`);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing cropped image: ${filePath}`);
    }
    uploadBytes += fs.statSync(filePath).size;
  }
  console.log(
    `Storage check: current=${(currentBytes / 1024 / 1024).toFixed(2)} MB, new=${(uploadBytes / 1024).toFixed(1)} KB, limit=${(MAX_STORAGE_BYTES / 1024 / 1024).toFixed(0)} MB`,
  );
  if (currentBytes + uploadBytes >= MAX_STORAGE_BYTES) {
    throw new Error("Storage quota exceeded!");
  }

  // 2. Ensure Brand + Division + 6 Subcategories exist
  const { error: brandErr } = await supabase.from("brands").upsert(
    { id: "brand-basil-paints", slug: "basil-paints", name: "Basil Paints" },
    { onConflict: "id" },
  );
  if (brandErr) throw new Error(`Brand upsert failed: ${brandErr.message}`);

  const { error: divErr } = await supabase.from("categories").upsert(
    {
      id: "cat-paints-emulsions",
      slug: "paints-emulsions",
      name: "Paints & Emulsions",
      parent_id: null,
      description: "Architectural Interior & Exterior Emulsions, Primers, Textures & Protective Coatings",
      backdrop_url: "/images/covers/accessories-cover.jpg",
      sort_order: 5,
    },
    { onConflict: "id" },
  );
  if (divErr) throw new Error(`Division upsert failed: ${divErr.message}`);

  const { error: subErr } = await supabase
    .from("categories")
    .upsert(SUBCATEGORIES, { onConflict: "id" });
  if (subErr) throw new Error(`Subcategories upsert failed: ${subErr.message}`);
  console.log("Brand, division, and 6 subcategories upserted.");

  // 3. Remove old .webp files if any, then upload 26 PNGs and build product rows
  const { data: existingFiles } = await supabase.storage.from(BUCKET).list("basil-paints", { limit: 100 });
  const oldWebps = (existingFiles ?? [])
    .filter((f) => f.name.endsWith(".webp"))
    .map((f) => `basil-paints/${f.name}`);
  if (oldWebps.length > 0) {
    await supabase.storage.from(BUCKET).remove(oldWebps);
    console.log(`Removed ${oldWebps.length} old .webp files from storage.`);
  }

  const productRows = [];
  for (const p of PRODUCTS) {
    const filePath = path.join(IMAGE_DIR, `${p.slug}.png`);
    const fileBuffer = fs.readFileSync(filePath);
    const storagePath = `basil-paints/${p.slug}.png`;

    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, fileBuffer, {
        contentType: "image/png",
        upsert: true,
        cacheControl: "31536000",
      });
    if (upErr) throw new Error(`Upload failed for ${storagePath}: ${upErr.message}`);

    const { data: pubData } = supabase.storage.from(BUCKET).getPublicUrl(storagePath);
    const publicUrl = pubData.publicUrl;

    productRows.push({
      id: p.id,
      slug: p.slug,
      sku: p.sku,
      company_name: "Basil Paints",
      product_name: p.product_name,
      colour: "Tintable / Multi-Shade",
      division: "Paints & Emulsions",
      main_category: "paints-emulsions",
      subcategory: p.subcategory,
      product_type: p.product_type,
      category_id: "cat-paints-emulsions",
      subcategory_id: p.subcategory_id,
      brand_id: "brand-basil-paints",
      department: p.product_type,
      finish: p.finish,
      subtitle: p.subtitle,
      description: p.description,
      badge: p.badge,
      badge_tone: p.badge_tone,
      featured_border: false,
      quote_label: "Request Quote",
      search_keywords: `basil paints ${p.product_name} ${p.subtitle} ${p.product_type} ${p.finish} paints emulsions`.toLowerCase(),
      image_url: publicUrl,
      specs: {
        brand: "Basil Paints",
        category: p.product_type,
        variant: p.subtitle,
        finish: p.finish,
      },
      visibility: "published",
    });
  }

  // 4. Upsert all 26 products idempotently (no duplicates)
  const { error: prodErr } = await supabase
    .from("products")
    .upsert(productRows, { onConflict: "id" });
  if (prodErr) throw new Error(`Products upsert failed: ${prodErr.message}`);
  console.log(`Upserted ${productRows.length} Basil Paints products into public.products.`);

  // 5. Verify all 26 DB records & public image URLs
  const { data: verifyRows, error: verErr } = await supabase
    .from("products")
    .select("id, product_name, subcategory, image_url, visibility")
    .eq("brand_id", "brand-basil-paints")
    .eq("category_id", "cat-paints-emulsions");
  if (verErr) throw new Error(`Verification query failed: ${verErr.message}`);

  console.log(`DB verification: found ${verifyRows.length} rows under brand-basil-paints.`);
  if (verifyRows.length !== 26) {
    throw new Error(`Expected 26 DB rows, found ${verifyRows.length}`);
  }

  let okUrls = 0;
  for (const row of verifyRows) {
    const res = await fetch(row.image_url, { method: "HEAD" });
    if (!res.ok) {
      throw new Error(`Image URL check failed (${res.status}) for ${row.id}: ${row.image_url}`);
    }
    okUrls++;
  }
  console.log(`Image URL verification: ${okUrls}/${verifyRows.length} returned HTTP 200.`);
  console.log("ALL 26 BASIL PAINTS PRODUCTS IMPORTED AND VERIFIED SUCCESSFULLY.");
}

main().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
