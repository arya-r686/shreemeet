import fs from "node:fs/promises";
import path from "node:path";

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
  const accessToken = process.env.SUPABASE_ACCESS_TOKEN;
  const projectRef = "nddvrplgtjtepesufmog";

  const sql = `
    -- 1. Categories table (main categories + subcategories via parent_id)
    create table if not exists public.categories (
      id text primary key,
      slug text unique not null,
      name text not null,
      parent_id text references public.categories(id) on delete cascade,
      description text not null default '',
      backdrop_url text not null default '',
      sort_order int not null default 0,
      created_at timestamptz not null default now()
    );

    -- 2. Brands table
    create table if not exists public.brands (
      id text primary key,
      slug text unique not null,
      name text unique not null,
      created_at timestamptz not null default now()
    );

    -- 3. Extend existing public.products without deleting or breaking existing columns
    alter table public.products add column if not exists sku text not null default '';
    alter table public.products add column if not exists main_category text not null default 'uncategorised';
    alter table public.products add column if not exists subcategory text not null default 'uncategorised';
    alter table public.products add column if not exists product_type text not null default 'Uncategorised';
    alter table public.products add column if not exists category_id text references public.categories(id);
    alter table public.products add column if not exists subcategory_id text references public.categories(id);
    alter table public.products add column if not exists brand_id text references public.brands(id);

    create index if not exists idx_products_main_category on public.products (main_category);
    create index if not exists idx_products_subcategory on public.products (subcategory);
    create index if not exists idx_products_product_type on public.products (product_type);
    create index if not exists idx_products_brand_id on public.products (brand_id);

    alter table public.categories enable row level security;
    alter table public.brands enable row level security;

    do $$
    begin
      if not exists (
        select 1 from pg_policies where tablename = 'categories' and policyname = 'Public read categories'
      ) then
        create policy "Public read categories" on public.categories for select using (true);
      end if;
      if not exists (
        select 1 from pg_policies where tablename = 'brands' and policyname = 'Public read brands'
      ) then
        create policy "Public read brands" on public.brands for select using (true);
      end if;
    end $$;

    -- 4. Seed 5 Main Categories + Uncategorised
    insert into public.categories (id, slug, name, parent_id, description, backdrop_url, sort_order) values
      ('cat-tiles', 'tiles', 'Tiles', null, 'Porcelain Slabs, GVT, Moroccan & Designer Floor/Wall Tiles', 'https://lh3.googleusercontent.com/aida/ALJJyrCIXdlCjdxfVy1SvUeu-9Cu8ny_EBqI0Fncu5uUpuBSSS21DxFGbvxlbuTZFGjwY0xK1vOTgGtUtSOP8Ehk4PeOo4w6CalpiepDjgJCGWo3QjdIJwVtkOD9deFaMGyUIX3fHSpO-mTY1YY-iDvz0XNJc04w8vZByp1WK2uQMiT3LaLpWUgy_5BBGMwPxE5UXCKxCa-YnB3zPNlvCr8ueRAuevRcq6HCytfVq6gSclr6wkv3cw0_ny3VPCPCXw', 1),
      ('cat-sanitaryware-bath', 'sanitaryware-bath-fittings', 'Sanitaryware & Bath Fittings', null, 'Wash Basins, Wall Hung & One Piece Toilets, Mixers & Rain Showers', 'https://lh3.googleusercontent.com/aida/ALJJyrBg3hkUBxggDF9Sd8VtnBLG6euDsiEoHY56Uqjbhzd3MNc7e85DfuW-FOf7eHhVDEkhTP-Tt1VQUQc6YrBM74HAZt4nOnvXkdiDC4nQRx9uS-WyNVogBp9a77AJKE7bFwZhzvJ6YSEZko9VtJhLCB1cQHpD1JmfgEFt9joqmhJFj87kw31dhjFVyyvSn09WlZWrswrANn6-TMvYe5hXfgDQtlSSwAgX6DM85Xhj6iUcMf-F9H3-KDNZ3l1tNveYVmBd', 2),
      ('cat-handmade', 'handmade-products', 'Handmade Products', null, 'Wekarigar Terracotta Reliefs, Sculptures & Sacred Medallions', '/images/products/15-wekarigar-facade-grid-9x13.jpg', 3),
      ('cat-accessories', 'bathroom-accessories', 'Bathroom Accessories', null, 'Soap Dishes, Towel Racks, Dispensers, Mirrors, Shelves & Hooks', 'https://nddvrplgtjtepesufmog.supabase.co/storage/v1/object/public/catalog-images/avon-touch/avon-breza-series-pvd-gold-napkin-ring-p10-2.jpg', 4),
      ('cat-stone-mosaics', 'natural-stone-mosaics', 'Natural Stone & Mosaics', null, 'Desert Glisten, Bianco Ora, Travertine, Basalt & Wall Cladding', 'https://lh3.googleusercontent.com/aida/ALJJyrCnf15kGPte-em2BgIdrXO-Vl1XmGPYlfjnmgXlwxivEqnBcHJ_V9El6PTsDB4BWls6xS-7dxuPfyxJIcUKuTI7jcwF6QWoQc_XcK5CLMgP8Iam9-5slZ2hXCCneMrRNlmMWrVM3N7IvoYXawVviD2zsQmCrrUDiMAQyFPX1UGBhbxjsmNnkHaxapurcJUUIqn2dmhbfF54Afpppf8VQ8rKFgXa5cOcgEZzkTJDfLUNP6_k3b24kU6CnzCmLeW1GwE', 5),
      ('cat-uncategorised', 'uncategorised', 'Uncategorised', null, 'Products pending manual category review', '', 99)
    on conflict (id) do update set
      name = excluded.name,
      description = excluded.description,
      backdrop_url = excluded.backdrop_url,
      sort_order = excluded.sort_order;

    -- 5. Seed Subcategories
    insert into public.categories (id, slug, name, parent_id, description, sort_order) values
      -- Tiles subcategories
      ('sub-porcelain-slabs', 'porcelain-slabs', 'Porcelain Slabs', 'cat-tiles', 'Large-format imported & bookmatched porcelain slabs', 1),
      ('sub-floor-wall-tiles', 'floor-wall-tiles', 'Floor & Wall Tiles', 'cat-tiles', 'Vitrified, GVT, wooden planks & ceramic tiles', 2),
      ('sub-designer-tiles', 'designer-moroccan-tiles', 'Designer & Moroccan Tiles', 'cat-tiles', 'Moroccan, elevation & decorative tiles', 3),
      ('sub-tile-adhesives', 'adhesives-protection', 'Adhesives & Floor Protection', 'cat-tiles', 'Tile adhesives, epoxy & Bubble Guard sheets', 4),

      -- Sanitaryware & Bath Fittings subcategories
      ('sub-sanitaryware', 'sanitaryware', 'Sanitaryware', 'cat-sanitaryware-bath', 'Wash Basins, Wall Hung Toilets, One Piece Toilets & Sinks', 1),
      ('sub-bath-fittings', 'bath-fittings', 'Bath Fittings', 'cat-sanitaryware-bath', 'Rain Showers, Mixers, Faucets & Concealed Valves', 2),

      -- Handmade Products subcategories
      ('sub-wall-reliefs', 'wall-reliefs-murals', 'Wall Reliefs & Murals', 'cat-handmade', 'Hand-sculpted terracotta & stone relief wall art', 1),
      ('sub-sacred-medallions', 'sacred-medallions', 'Sacred Medallions', 'cat-handmade', 'Circular hand-sculpted architectural medallions', 2),
      ('sub-sculptures', 'freestanding-sculptures', 'Freestanding Sculptures', 'cat-handmade', 'Terracotta & obsidian figurative sculptures and busts', 3),

      -- Bathroom Accessories subcategories
      ('sub-soap-dispensers', 'soap-dishes-dispensers', 'Soap Dishes & Dispensers', 'cat-accessories', 'Brass, glass & liquid soap dishes and dispensers', 1),
      ('sub-towel-racks', 'towel-rods-racks-rings', 'Towel Rods, Racks & Rings', 'cat-accessories', 'Towel rods, racks, folding racks & napkin rings', 2),
      ('sub-hooks-mirrors', 'hooks-holders-mirrors', 'Hooks, Holders & Mirrors', 'cat-accessories', 'Robe hooks, khutti hooks, tumbler/paper holders & mirrors', 3),
      ('sub-shelves-utility', 'shelves-corners-utility', 'Shelves, Corners & Utility', 'cat-accessories', 'Glass & SS304 shelves, corners, grab bars & hand dryers', 4),

      -- Natural Stone & Mosaics subcategories
      ('sub-stone-cladding', 'natural-stone-cladding', 'Natural Stone Cladding', 'cat-stone-mosaics', 'Interlocking natural stone wall panels & veneers', 1),
      ('sub-stone-mosaics', 'stone-mosaics', 'Stone Mosaics', 'cat-stone-mosaics', 'Textured stone & swimming pool mosaics', 2),

      -- Uncategorised subcategory
      ('sub-uncategorised', 'uncategorised-items', 'Uncategorised', 'cat-uncategorised', 'Items awaiting manual classification', 99)
    on conflict (id) do update set
      name = excluded.name,
      parent_id = excluded.parent_id,
      description = excluded.description,
      sort_order = excluded.sort_order;

    -- 6. Seed known Brands
    insert into public.brands (id, slug, name) values
      ('brand-wekarigar', 'wekarigar', 'Wekarigar'),
      ('brand-avon-touch', 'avon-touch', 'Avon Touch'),
      ('brand-kajaria', 'kajaria', 'Kajaria'),
      ('brand-johnson', 'johnson', 'Johnson'),
      ('brand-somany', 'somany', 'Somany'),
      ('brand-varmora', 'varmora', 'Varmora'),
      ('brand-qutone', 'qutone', 'Qutone'),
      ('brand-simpolo', 'simpolo', 'Simpolo'),
      ('brand-hindware', 'hindware', 'HindWare'),
      ('brand-jaquar', 'jaquar', 'Jaquar'),
      ('brand-cera', 'cera', 'CERA'),
      ('brand-parryware', 'parryware', 'Parryware'),
      ('brand-astral', 'astral-bathware', 'Astral Bathware'),
      ('brand-roff', 'roff-tenax', 'Roff & Tenax')
    on conflict (id) do update set name = excluded.name;
  `;

  await runSql(projectRef, accessToken, sql);
  console.log("Categories, brands, and product columns created and seeded successfully.");
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});
