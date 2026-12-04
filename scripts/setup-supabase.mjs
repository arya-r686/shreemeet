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

async function runSql(projectRef, accessToken, query) {
  const res = await fetch(
    `https://api.supabase.com/v1/projects/${projectRef}/database/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    },
  );
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`SQL error (${res.status}): ${text}`);
  }
  return JSON.parse(text);
}

async function main() {
  await loadEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const accessToken = process.env.SUPABASE_ACCESS_TOKEN;
  const bucketName = process.env.SUPABASE_STORAGE_BUCKET || "catalog-images";
  const projectRef = "nddvrplgtjtepesufmog";

  if (!url || !serviceKey || !accessToken) {
    throw new Error("Missing Supabase env vars in .env.local");
  }

  console.log("1. Creating PostgreSQL tables (products, quotes, showroom_visits)...");
  const schemaSql = `
    create table if not exists public.products (
      id text primary key,
      slug text unique not null,
      company_name text not null default 'Wekarigar',
      product_name text not null,
      colour text not null default '',
      division text not null default 'handcrafted',
      department text not null default 'wall-murals',
      finish text not null default 'Terracotta',
      subtitle text not null default '',
      description text not null default '',
      badge text not null default '',
      badge_tone text not null default 'dark',
      featured_border boolean not null default false,
      quote_label text not null default '',
      search_keywords text not null default '',
      image_url text not null,
      specs jsonb not null default '{}'::jsonb,
      created_at timestamptz not null default now()
    );

    create index if not exists idx_products_division on public.products (division);
    create index if not exists idx_products_department on public.products (department);
    create index if not exists idx_products_company on public.products (company_name);
    create index if not exists idx_products_colour on public.products (colour);

    create table if not exists public.quotes (
      id uuid primary key default gen_random_uuid(),
      reference_code text unique not null,
      customer_name text not null,
      phone text not null,
      project_type text not null,
      notes text not null default '',
      items jsonb not null default '[]'::jsonb,
      status text not null default 'new',
      created_at timestamptz not null default now()
    );

    create table if not exists public.showroom_visits (
      id uuid primary key default gen_random_uuid(),
      reference_code text unique not null,
      visitor_name text not null,
      phone text not null,
      showroom text not null,
      preferred_date text not null,
      notes text not null default '',
      created_at timestamptz not null default now()
    );

    alter table public.products enable row level security;
    alter table public.quotes enable row level security;
    alter table public.showroom_visits enable row level security;

    do $$
    begin
      if not exists (
        select 1 from pg_policies where tablename = 'products' and policyname = 'Public read products'
      ) then
        create policy "Public read products" on public.products for select using (true);
      end if;
    end $$;
  `;

  await runSql(projectRef, accessToken, schemaSql);
  console.log("   Tables created successfully.");

  console.log(`2. Ensuring public storage bucket '${bucketName}' exists...`);
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false },
  });

  const { data: buckets, error: listErr } = await supabase.storage.listBuckets();
  if (listErr) throw listErr;

  if (!buckets.some((b) => b.name === bucketName)) {
    const { error: createErr } = await supabase.storage.createBucket(bucketName, {
      public: true,
      fileSizeLimit: 10 * 1024 * 1024, // 10 MB max per image
    });
    if (createErr) throw createErr;
    console.log(`   Created public bucket '${bucketName}'.`);
  } else {
    console.log(`   Bucket '${bucketName}' already exists.`);
  }
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});
