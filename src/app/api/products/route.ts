import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { categoriseProduct } from "@/lib/categoriser";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  createErrorRef,
  getClientIp,
  logSecurityEvent,
  logServerError,
} from "@/lib/security-log";
import { getSupabaseAdmin, getSupabasePublic } from "@/lib/supabase";
import {
  cleanText,
  isSafeImageUrl,
  PayloadTooLargeError,
  readJsonWithLimit,
  sanitizeSearchQuery,
} from "@/lib/validation";
import type { Product } from "@/types/catalog";

function mapRow(row: Record<string, unknown>): Product {
  const company = (row.company_name as string) ?? "";
  const colour = (row.colour as string) ?? "";
  const productName = (row.product_name as string) ?? "";

  return {
    id: row.id as string,
    slug: row.slug as string,
    companyName: company,
    colour,
    division: (row.division as string) ?? "",
    mainCategory: (row.main_category as string) ?? "uncategorised",
    subcategory: (row.subcategory as string) ?? "uncategorised-items",
    productType: (row.product_type as string) ?? "Uncategorised",
    title: productName,
    subtitle:
      (row.subtitle as string) ||
      `${company}${colour ? ` • ${colour}` : ""}`,
    description: (row.description as string) ?? "",
    department: (row.department as Product["department"]) ?? "wall-murals",
    finish: (row.finish as Product["finish"]) ?? "Glossy",
    badge: (row.badge as string) || company,
    badgeTone: (row.badge_tone as Product["badgeTone"]) ?? "dark",
    featuredBorder: Boolean(row.featured_border),
    arTitle: productName,
    arSpec: colour,
    imageUrl: row.image_url as string,
    quoteLabel:
      (row.quote_label as string) || `${company} — ${productName}`,
    searchKeywords: (row.search_keywords as string) ?? "",
    specs: {
      originOrBrand: company || "Unbranded",
      dimensions: "",
      application: (row.product_type as string) ?? "",
      supplyMode: "Retail & Wholesale",
    },
  };
}

export async function GET(request: NextRequest) {
  const limited = await enforceRateLimit(request, "products_get", 120, 60_000);
  if (limited) return limited;

  try {
    const { searchParams } = request.nextUrl;
    const category = cleanText(searchParams.get("category"), 64).toLowerCase();
    const subcategory = cleanText(searchParams.get("subcategory"), 64).toLowerCase();
    const productType = cleanText(searchParams.get("productType"), 80);
    const brand = cleanText(
      searchParams.get("brand") ?? searchParams.get("company"),
      80,
    );
    const division = cleanText(searchParams.get("division"), 64).toLowerCase();
    const dept = (cleanText(searchParams.get("dept"), 64) || "all").toLowerCase();
    const finish = cleanText(searchParams.get("finish"), 64) || "all";
    const colour = sanitizeSearchQuery(searchParams.get("colour") ?? "");
    const q = sanitizeSearchQuery(searchParams.get("q") ?? "");
    const page = Math.max(1, Math.min(500, Number(searchParams.get("page") ?? 1) || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") ?? 48) || 48));
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const supabase = getSupabasePublic();
    let query = supabase
      .from("products")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: true })
      .range(from, to);

    if (category && category !== "all") {
      query = query.eq("main_category", category);
    }
    if (subcategory && subcategory !== "all") {
      query = query.eq("subcategory", subcategory);
    }
    if (productType && productType.toLowerCase() !== "all") {
      query = query.eq("product_type", productType);
    }
    if (brand && brand.toLowerCase() !== "all") {
      query = query.eq("company_name", brand);
    }
    if (division && division !== "all") {
      query = query.eq("division", division);
    }
    if (dept && dept !== "all") {
      query = query.eq("department", dept);
    }
    if (finish && finish.toLowerCase() !== "all") {
      query = query.eq("finish", finish);
    }
    if (colour) {
      query = query.ilike("colour", `%${colour}%`);
    }
    if (q) {
      query = query.or(
        `product_name.ilike.%${q}%,company_name.ilike.%${q}%,colour.ilike.%${q}%,product_type.ilike.%${q}%,search_keywords.ilike.%${q}%`,
      );
    }

    const { data, error, count } = await query;
    if (error) throw error;

    const products = (data ?? []).map((row) => mapRow(row as Record<string, unknown>));
    const total = count ?? products.length;

    return NextResponse.json({
      products,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    const referenceId = createErrorRef();
    logServerError("/products GET", referenceId, err);
    logSecurityEvent({
      event: "server_error",
      ip: getClientIp(request),
      path: "/api/products",
      status: 500,
      referenceId,
    });
    return NextResponse.json(
      { error: "Unable to load products right now.", referenceId },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const authError = requireAdmin(request);
  if (authError) return authError;

  const limited = await enforceRateLimit(request, "products_post", 30, 60_000);
  if (limited) return limited;

  try {
    const body = await readJsonWithLimit<{
      productName?: unknown;
      sku?: unknown;
      description?: unknown;
      companyName?: unknown;
      colour?: unknown;
      finish?: unknown;
      imageUrl?: unknown;
    }>(request, 65536);

    const productName = cleanText(body.productName, 160);
    const sku = cleanText(body.sku, 64);
    const description = cleanText(body.description, 1000);
    const companyName = cleanText(body.companyName, 80);
    const colour = cleanText(body.colour, 64);
    const finish = cleanText(body.finish, 40) || "Glossy";
    const imageUrl = cleanText(body.imageUrl, 500);

    if (!productName || productName.length < 2) {
      return NextResponse.json(
        { error: "productName is required (2–160 characters)." },
        { status: 400 },
      );
    }

    if (!isSafeImageUrl(imageUrl)) {
      return NextResponse.json(
        { error: "imageUrl must be a relative /images/ path or https:// URL." },
        { status: 400 },
      );
    }

    const cat = categoriseProduct({
      productName,
      sku,
      description,
      companyName,
    });

    const slugBase = productName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 64);
    const slug = `${slugBase || "product"}-${Date.now().toString(36)}`;
    const id = `prod-${slug}`;
    const brandId = `brand-${cat.brandSlug}`;

    const supabase = getSupabaseAdmin();
    await supabase
      .from("brands")
      .upsert({ id: brandId, slug: cat.brandSlug, name: cat.brandName }, { onConflict: "id" });

    const { data, error } = await supabase
      .from("products")
      .insert({
        id,
        slug,
        sku,
        company_name: cat.brandName,
        product_name: productName,
        colour,
        division: cat.mainCategory,
        main_category: cat.mainCategory,
        subcategory: cat.subcategory,
        product_type: cat.productType,
        category_id: cat.categoryId,
        subcategory_id: cat.subcategoryId,
        brand_id: brandId,
        department: cat.subcategory,
        finish,
        subtitle: `${cat.brandName}${colour ? ` • ${colour}` : ""}`,
        description,
        badge: cat.brandName,
        quote_label: `${cat.brandName} — ${productName}`,
        search_keywords: `${cat.brandName} ${productName} ${colour} ${cat.productType}`.toLowerCase(),
        image_url: imageUrl,
        visibility: "published",
      })
      .select("*")
      .single();

    if (error) throw error;

    logSecurityEvent({
      event: "admin_mutation",
      ip: getClientIp(request),
      path: "/api/products",
      status: 201,
      detail: `created_product=${id}`,
    });

    return NextResponse.json(
      {
        product: mapRow(data as Record<string, unknown>),
        categorisation: cat,
      },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof PayloadTooLargeError) {
      return NextResponse.json(
        { error: "Request payload too large." },
        { status: 413 },
      );
    }
    const referenceId = createErrorRef();
    logServerError("/products POST", referenceId, err);
    logSecurityEvent({
      event: "server_error",
      ip: getClientIp(request),
      path: "/api/products",
      status: 500,
      referenceId,
    });
    return NextResponse.json(
      { error: "Unable to create product.", referenceId },
      { status: 500 },
    );
  }
}
