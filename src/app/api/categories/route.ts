import { NextRequest, NextResponse } from "next/server";
import { ensureFiveDivisionsMigrated } from "@/lib/migrate-divisions";
import { enforceRateLimit } from "@/lib/rate-limit";
import {
  createErrorRef,
  getClientIp,
  logSecurityEvent,
  logServerError,
} from "@/lib/security-log";
import { getSupabasePublic } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const limited = await enforceRateLimit(request, "categories_get", 120, 60_000);
  if (limited) return limited;

  try {
    await ensureFiveDivisionsMigrated();
    const supabase = getSupabasePublic();

    const [{ data: categories, error: catErr }, { data: products, error: prodErr }] =
      await Promise.all([
        supabase
          .from("categories")
          .select("id, slug, name, parent_id, description, backdrop_url, sort_order")
          .order("sort_order", { ascending: true }),
        supabase
          .from("products")
          .select("main_category, subcategory, product_type, company_name")
          .limit(10000),
      ]);

    if (catErr) throw catErr;
    if (prodErr) throw prodErr;

    const mainCounts: Record<string, number> = {};
    const subCounts: Record<string, number> = {};
    const brandsByMain: Record<string, Set<string>> = {};
    const brandsBySub: Record<string, Set<string>> = {};

    for (const p of products ?? []) {
      const m = (p.main_category as string) || "uncategorised";
      const s = (p.subcategory as string) || "uncategorised-items";
      const b = (p.company_name as string) || "";
      mainCounts[m] = (mainCounts[m] || 0) + 1;
      subCounts[s] = (subCounts[s] || 0) + 1;
      if (b) {
        if (!brandsByMain[m]) brandsByMain[m] = new Set();
        brandsByMain[m].add(b);
        if (!brandsBySub[s]) brandsBySub[s] = new Set();
        brandsBySub[s].add(b);
      }
    }

    const allCats = categories ?? [];
    const mains = allCats
      .filter((c) => c.parent_id === null)
      .map((main) => ({
        id: main.id as string,
        slug: main.slug as string,
        name: main.name as string,
        description: (main.description as string) ?? "",
        backdropUrl: (main.backdrop_url as string) ?? "",
        count: mainCounts[main.slug as string] || 0,
        brands: Array.from(brandsByMain[main.slug as string] || []).sort(),
        subcategories: allCats
          .filter((sub) => sub.parent_id === main.id)
          .map((sub) => ({
            id: sub.id as string,
            slug: sub.slug as string,
            name: sub.name as string,
            description: (sub.description as string) ?? "",
            count: subCounts[sub.slug as string] || 0,
            brands: Array.from(brandsBySub[sub.slug as string] || []).sort(),
          })),
      }));

    return NextResponse.json({
      categories: mains.filter((c) => c.slug !== "uncategorised"),
      uncategorised: mains.find((c) => c.slug === "uncategorised") ?? null,
    });
  } catch (err) {
    const referenceId = createErrorRef();
    logServerError("/categories GET", referenceId, err);
    logSecurityEvent({
      event: "server_error",
      ip: getClientIp(request),
      path: "/api/categories",
      status: 500,
      referenceId,
    });
    return NextResponse.json(
      { error: "Unable to load categories right now.", referenceId },
      { status: 500 },
    );
  }
}
