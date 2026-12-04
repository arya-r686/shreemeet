import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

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

const INITIAL_PRODUCTS = [
  {
    id: "prod-1",
    slug: "serene-gaze-i-terracotta-relief",
    company_name: "Wekarigar",
    product_name: "Serene Gaze I — Relief Tile",
    colour: "Terracotta",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Terracotta",
    subtitle: "Terracotta • Wall Relief",
    description: "Hand-sculpted square terracotta bas-relief portrait tile with fine chisel detailing.",
    badge: "Wekarigar",
    badge_tone: "tertiary",
    featured_border: false,
    quote_label: "Serene Gaze I — Terracotta Relief Tile",
    search_keywords: "serene gaze terracotta relief tile portrait wall art wekarigar",
    local_file: "01-terracotta-gaze-1.jpg",
  },
  {
    id: "prod-2",
    slug: "harmony-duo-terracotta-sculpture",
    company_name: "Wekarigar",
    product_name: "Harmony Duo — Terracotta",
    colour: "Terracotta",
    division: "handcrafted",
    department: "sculptures",
    finish: "Terracotta",
    subtitle: "Terracotta • Freestanding",
    description: "Pair of hand-carved abstract standing figures with striated bark texture on a terracotta plinth.",
    badge: "Sculpture Pair",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Harmony Duo Sculpture (Terracotta Finish)",
    search_keywords: "harmony duo terracotta twin figure sculpture pedestal abstract",
    local_file: "02-harmony-duo-terracotta.jpg",
  },
  {
    id: "prod-3",
    slug: "harmony-duo-obsidian-sculpture",
    company_name: "Wekarigar",
    product_name: "Harmony Duo — Obsidian",
    colour: "Obsidian Charcoal",
    division: "handcrafted",
    department: "sculptures",
    finish: "Obsidian Charcoal",
    subtitle: "Obsidian Charcoal • Freestanding",
    description: "Twin abstract leaning figures finished in matte obsidian charcoal over a warm terracotta base.",
    badge: "Sculpture Pair",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Harmony Duo Sculpture (Obsidian Charcoal)",
    search_keywords: "harmony duo obsidian charcoal black twin figure sculpture pedestal",
    local_file: "03-harmony-duo-obsidian.jpg",
  },
  {
    id: "prod-4",
    slug: "solitude-contemplative-terracotta",
    company_name: "Wekarigar",
    product_name: "Solitude — Terracotta Figure",
    colour: "Terracotta",
    division: "handcrafted",
    department: "sculptures",
    finish: "Terracotta",
    subtitle: "Terracotta • Freestanding",
    description: "Expressive crouching figure with organic hand-worked surface texture on a matching plinth.",
    badge: "Hand-Sculpted",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Solitude Seated Sculpture (Terracotta)",
    search_keywords: "solitude seated crouching terracotta sculpture hand sculpted",
    local_file: "04-solitude-terracotta.jpg",
  },
  {
    id: "prod-6",
    slug: "solitude-contemplative-obsidian",
    company_name: "Wekarigar",
    product_name: "Solitude — Obsidian Figure",
    colour: "Obsidian Charcoal",
    division: "handcrafted",
    department: "sculptures",
    finish: "Obsidian Charcoal",
    subtitle: "Obsidian Charcoal • Freestanding",
    description: "Deep charcoal-patinated crouching sculpture mounted on a warm terracotta display plinth.",
    badge: "Hand-Sculpted",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Solitude Seated Sculpture (Obsidian Charcoal)",
    search_keywords: "solitude seated crouching obsidian charcoal black sculpture",
    local_file: "06-solitude-obsidian.jpg",
  },
  {
    id: "prod-7",
    slug: "sai-baba-terracotta-plaque",
    company_name: "Wekarigar",
    product_name: "Sai Baba — Framed Relief Plaque",
    colour: "Terracotta",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Terracotta",
    subtitle: "Terracotta • Wall Relief",
    description: "Framed high-relief terracotta devotional portrait crafted for warm ambient wall lighting.",
    badge: "Framed Plaque",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Sai Baba Framed Terracotta Relief Plaque",
    search_keywords: "sai baba framed terracotta relief wall plaque devotional",
    local_file: "07-sai-baba-terracotta-plaque.jpg",
  },
  {
    id: "prod-8",
    slug: "buddha-raw-stone-medallion",
    company_name: "Wekarigar",
    product_name: "Buddha — Raw Stone Medallion",
    colour: "Raw Stone",
    division: "handcrafted",
    department: "medallions",
    finish: "Raw Stone",
    subtitle: "Raw Stone • Sacred Medallion",
    description: "Textured raw-stone circular Buddha relief with organic, weathered architectural border.",
    badge: "Raw Stone",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Buddha Raw Stone Medallion Relief",
    search_keywords: "buddha raw stone textured circular medallion zen wall relief",
    local_file: "08-buddha-stone-medallion.jpg",
  },
  {
    id: "prod-9",
    slug: "the-thinker-terracotta-bust",
    company_name: "Wekarigar",
    product_name: "The Thinker — Sculpted Bust",
    colour: "Terracotta",
    division: "handcrafted",
    department: "sculptures",
    finish: "Terracotta",
    subtitle: "Terracotta • Freestanding",
    description: "Textured terracotta bust featuring an expressive hand-on-cheek silhouette on a display plinth.",
    badge: "Bust Sculpture",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "The Thinker Terracotta Bust Sculpture",
    search_keywords: "thinker bust face hand terracotta sculpture pedestal",
    local_file: "09-thinker-bust-terracotta.jpg",
  },
  {
    id: "prod-10",
    slug: "bal-krishna-obsidian-gold-frame",
    company_name: "Wekarigar",
    product_name: "Bal Krishna — Gold & Obsidian",
    colour: "Charcoal & Gold",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Gold Accented",
    subtitle: "Gold Accented • Wall Relief",
    description: "Ornate gold-framed charcoal relief of Bal Krishna adorned with 24K-tone gold jewelry and peacock feather.",
    badge: "Gold Framed",
    badge_tone: "tertiary",
    featured_border: true,
    quote_label: "Bal Krishna Framed Relief (Obsidian & Gold)",
    search_keywords: "bal krishna obsidian charcoal gold framed wall art relief",
    local_file: "10-bal-krishna-gold-obsidian.jpg",
  },
  {
    id: "prod-11",
    slug: "radha-krishna-classical-stone-mural",
    company_name: "Wekarigar",
    product_name: "Radha Krishna — Stone Mural",
    colour: "Stone White",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Raw Stone",
    subtitle: "Raw Stone • Wall Relief",
    description: "Classical white-stone high-relief mural depicting Radha Krishna with Kamdhenu, peacock, and botanical canopy.",
    badge: "Grand Mural",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Radha Krishna & Kamdhenu Stone Relief Mural",
    search_keywords: "radha krishna kamdhenu peacock raw stone white relief mural",
    local_file: "11-radha-krishna-stone-mural.jpg",
  },
  {
    id: "prod-13",
    slug: "serene-gaze-ii-botanical-relief",
    company_name: "Wekarigar",
    product_name: "Serene Gaze II — Leaf Relief",
    colour: "Terracotta",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Terracotta",
    subtitle: "Terracotta • Wall Relief",
    description: "Hand-carved terracotta portrait tile paired with a vertical botanical leaf branch border.",
    badge: "Wekarigar",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Serene Gaze II — Terracotta Leaf Relief Tile",
    search_keywords: "serene gaze ii botanical leaf terracotta relief tile",
    local_file: "13-terracotta-gaze-2.jpg",
  },
  {
    id: "prod-14",
    slug: "serene-gaze-iii-olive-relief",
    company_name: "Wekarigar",
    product_name: "Serene Gaze III — Foliage Relief",
    colour: "Terracotta",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Terracotta",
    subtitle: "Terracotta • Wall Relief",
    description: "Companion terracotta bas-relief tile with delicate facial contours and sweeping foliage relief.",
    badge: "Wekarigar",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Serene Gaze III — Terracotta Foliage Relief Tile",
    search_keywords: "serene gaze iii foliage olive branch terracotta relief tile",
    local_file: "14-terracotta-gaze-3.jpg",
  },
  {
    id: "prod-15",
    slug: "wekarigar-grand-architectural-facade",
    company_name: "Wekarigar",
    product_name: "Wekarigar Architectural Facade",
    colour: "Terracotta",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Terracotta",
    subtitle: "Terracotta • Wall Relief",
    description: "Full-scale modular terracotta relief wall installation combining botanical, human, and architectural tiles.",
    badge: "Full Facade",
    badge_tone: "tertiary",
    featured_border: true,
    quote_label: "Wekarigar Grand Architectural Terracotta Facade",
    search_keywords: "wekarigar grand architectural terracotta facade wall grid tiles",
    local_file: "15-wekarigar-facade-grid-9x13.jpg",
  },
  {
    id: "prod-16",
    slug: "royal-darbar-charcoal-gold-mural",
    company_name: "Wekarigar",
    product_name: "Royal Darbar — Charcoal & Gold",
    colour: "Charcoal & Gold",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Gold Accented",
    subtitle: "Gold Accented • Wall Relief",
    description: "Monumental horizontal court-scene relief in matte charcoal with gold-gilded canopy, medallions, and ornamental border.",
    badge: "Grand Mural",
    badge_tone: "tertiary",
    featured_border: true,
    quote_label: "Royal Darbar Relief Mural (Charcoal & Gold)",
    search_keywords: "royal darbar court scene charcoal gold framed panoramic wall mural",
    local_file: "16-royal-darbar-charcoal-gold.jpg",
  },
  {
    id: "prod-17",
    slug: "shiva-medallion-architectural-suite",
    company_name: "Wekarigar",
    product_name: "Shiva Medallion — Architectural Suite",
    colour: "Charcoal & Gold",
    division: "handcrafted",
    department: "medallions",
    finish: "Gold Accented",
    subtitle: "Gold Accented • Sacred Medallion",
    description: "Full-scale interior installation of the Adiyogi Shiva medallion paired with olive plaster and warm timber.",
    badge: "Room Scale",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Shiva Medallion — Architectural Room Edition",
    search_keywords: "shiva medallion room suite sage wall bedroom installation",
    local_file: "17-shiva-medallion-room-suite.jpg",
  },
  {
    id: "prod-18",
    slug: "wekarigar-corporate-lobby-wall",
    company_name: "Wekarigar",
    product_name: "Wekarigar Corporate Lobby Wall",
    colour: "Terracotta",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Terracotta",
    subtitle: "Terracotta • Wall Relief",
    description: "4×8 modular terracotta relief tile installation crafted for backlit corporate reception and hospitality lobbies.",
    badge: "Lobby 4×8",
    badge_tone: "tertiary",
    featured_border: false,
    quote_label: "Wekarigar Corporate Lobby Wall (4×8 Grid)",
    search_keywords: "wekarigar corporate lobby reception backlit terracotta modular wall",
    local_file: "18-wekarigar-lobby-installation.jpg",
  },
  {
    id: "prod-22",
    slug: "the-reader-terracotta-sculpture",
    company_name: "Wekarigar",
    product_name: "The Reader — Terracotta",
    colour: "Terracotta",
    division: "handcrafted",
    department: "sculptures",
    finish: "Terracotta",
    subtitle: "Terracotta • Freestanding",
    description: "Cross-legged textured terracotta figure absorbed in an open tablet/book on a matching terracotta pedestal.",
    badge: "Seated Figure",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "The Reader Sculpture (Terracotta)",
    search_keywords: "reader book seated cross legged terracotta sculpture pedestal",
    local_file: "22-the-reader-terracotta.jpg",
  },
  {
    id: "prod-23",
    slug: "indus-seals-3x3-framed-plaque",
    company_name: "Wekarigar",
    product_name: "Indus Valley Seals 3×3 — Framed",
    colour: "Obsidian Charcoal",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Obsidian Charcoal",
    subtitle: "Obsidian Charcoal • Wall Relief",
    description: "Detailed 9-tile Harappan seal collection featuring bull, unicorn, elephant, and tiger-tamer reliefs on linen backing.",
    badge: "Heritage 3×3",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Indus Valley Seals 3×3 Framed Charcoal Relief",
    search_keywords: "indus valley harappan seals 9 tiles framed charcoal linen bull elephant",
    local_file: "23-indus-seals-framed-plaque.jpg",
  },
  {
    id: "prod-24",
    slug: "the-family-trio-terracotta",
    company_name: "Wekarigar",
    product_name: "The Family Trio — Terracotta",
    colour: "Terracotta",
    division: "handcrafted",
    department: "sculptures",
    finish: "Terracotta",
    subtitle: "Terracotta • Freestanding",
    description: "Three-figure textured terracotta ensemble portraying two adults and a child in thoughtful repose on one plinth.",
    badge: "Trio Ensemble",
    badge_tone: "tertiary",
    featured_border: false,
    quote_label: "The Family Trio Sculpture Ensemble (Terracotta)",
    search_keywords: "family trio three figures terracotta sculpture ensemble pedestal",
    local_file: "24-family-trio-terracotta.jpg",
  },
  {
    id: "prod-25",
    slug: "tribal-grace-trio-obsidian-relief",
    company_name: "Wekarigar",
    product_name: "Tribal Grace Trio — Framed",
    colour: "Obsidian Charcoal",
    division: "handcrafted",
    department: "wall-murals",
    finish: "Obsidian Charcoal",
    subtitle: "Obsidian Charcoal • Wall Relief",
    description: "Three elongated charcoal relief figures with etched geometric drapery mounted on raw woven linen in a timber frame.",
    badge: "Linen Framed",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "Tribal Grace Trio Framed Obsidian Relief",
    search_keywords: "tribal grace trio three women obsidian charcoal linen framed wall art",
    local_file: "25-tribal-grace-trio-obsidian.jpg",
  },
  {
    id: "prod-27",
    slug: "the-reader-obsidian-sculpture",
    company_name: "Wekarigar",
    product_name: "The Reader — Obsidian",
    colour: "Obsidian Charcoal",
    division: "handcrafted",
    department: "sculptures",
    finish: "Obsidian Charcoal",
    subtitle: "Obsidian Charcoal • Freestanding",
    description: "Matte obsidian charcoal edition of the cross-legged reader figure with sculpted open manuscript on a terracotta plinth.",
    badge: "Seated Figure",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "The Reader Sculpture (Obsidian Charcoal)",
    search_keywords: "reader book seated obsidian charcoal black sculpture pedestal",
    local_file: "27-the-reader-obsidian.jpg",
  },
  {
    id: "prod-28",
    slug: "the-thinker-bust-obsidian",
    company_name: "Wekarigar",
    product_name: "The Thinker — Obsidian Bust",
    colour: "Obsidian Charcoal",
    division: "handcrafted",
    department: "sculptures",
    finish: "Obsidian Charcoal",
    subtitle: "Obsidian Charcoal • Freestanding",
    description: "Charcoal-finished profile bust with stippled stone texture contrasted against a warm terracotta plinth.",
    badge: "Bust Sculpture",
    badge_tone: "dark",
    featured_border: false,
    quote_label: "The Thinker Obsidian Bust Sculpture",
    search_keywords: "thinker bust planter profile obsidian charcoal black sculpture",
    local_file: "28-thinker-vessel-obsidian.jpg",
  },
];

async function main() {
  await loadEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || "catalog-images";
  const maxBytes = Number(process.env.MAX_STORAGE_BYTES || 900_000_000);

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  let usedBytes = await getBucketUsageBytes(supabase, bucketName);
  console.log(`Current bucket usage: ${(usedBytes / 1024 / 1024).toFixed(2)} MB / ${(maxBytes / 1024 / 1024).toFixed(0)} MB limit`);

  const rows = [];
  for (const item of INITIAL_PRODUCTS) {
    const filePath = path.join(process.cwd(), "public", "images", "products", item.local_file);
    const buffer = await fs.readFile(filePath);

    if (usedBytes + buffer.length > maxBytes) {
      console.error(`STOPPING: Storage safety limit (${maxBytes} bytes) would be exceeded. No extra charges incurred.`);
      process.exit(2);
    }

    const storageKey = `wekarigar/${item.local_file}`;
    const { error: uploadErr } = await supabase.storage
      .from(bucketName)
      .upload(storageKey, buffer, {
        contentType: "image/jpeg",
        upsert: true,
      });

    if (uploadErr) throw uploadErr;
    usedBytes += buffer.length;

    const { data: pub } = supabase.storage.from(bucketName).getPublicUrl(storageKey);

    rows.push({
      id: item.id,
      slug: item.slug,
      company_name: item.company_name,
      product_name: item.product_name,
      colour: item.colour,
      division: item.division,
      department: item.department,
      finish: item.finish,
      subtitle: item.subtitle,
      description: item.description,
      badge: item.badge,
      badge_tone: item.badge_tone,
      featured_border: item.featured_border,
      quote_label: item.quote_label,
      search_keywords: item.search_keywords,
      image_url: pub.publicUrl,
      specs: {
        originOrBrand: item.company_name,
        colour: item.colour,
      },
    });
  }

  const { error: upsertErr } = await supabase
    .from("products")
    .upsert(rows, { onConflict: "id" });
  if (upsertErr) throw upsertErr;

  console.log(`Uploaded ${rows.length} images to '${bucketName}' and upserted ${rows.length} rows into 'products'.`);
  console.log(`Final bucket usage: ${(usedBytes / 1024 / 1024).toFixed(2)} MB`);
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
