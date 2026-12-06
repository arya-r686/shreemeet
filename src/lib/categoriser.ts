export interface CategorisationInput {
  productName: string;
  sku?: string;
  description?: string;
  companyName?: string;
  department?: string;
  division?: string;
  searchKeywords?: string;
}

export interface CategorisationResult {
  mainCategory: string;
  categoryId: string;
  subcategory: string;
  subcategoryId: string;
  productType: string;
  brandName: string;
  brandSlug: string;
  confident: boolean;
}

const KNOWN_BRANDS: { match: RegExp; name: string; slug: string }[] = [
  { match: /\bwekarigar\b/i, name: "Wekarigar", slug: "wekarigar" },
  { match: /\bavon\s*touch\b/i, name: "Avon Touch", slug: "avon-touch" },
  { match: /\bkajaria\b/i, name: "Kajaria", slug: "kajaria" },
  { match: /\bjohnson\b/i, name: "Johnson", slug: "johnson" },
  { match: /\bsomany\b/i, name: "Somany", slug: "somany" },
  { match: /\bvarmora\b/i, name: "Varmora", slug: "varmora" },
  { match: /\bqutone\b/i, name: "Qutone", slug: "qutone" },
  { match: /\bsimpolo\b/i, name: "Simpolo", slug: "simpolo" },
  { match: /\bhindware\b/i, name: "HindWare", slug: "hindware" },
  { match: /\bjaquar\b/i, name: "Jaquar", slug: "jaquar" },
  { match: /\bcera\b/i, name: "CERA", slug: "cera" },
  { match: /\bparryware\b/i, name: "Parryware", slug: "parryware" },
  { match: /\bastral\b/i, name: "Astral Bathware", slug: "astral-bathware" },
  { match: /\broff\b|\btenax\b/i, name: "Roff & Tenax", slug: "roff-tenax" },
  { match: /\bbasil\s*paints?\b/i, name: "Basil Paints", slug: "basil-paints" },
];

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function resolveBrand(input: CategorisationInput): {
  brandName: string;
  brandSlug: string;
} {
  const rawCompany = (input.companyName ?? "").trim();
  const hay = `${rawCompany} ${input.productName} ${input.description ?? ""} ${input.sku ?? ""}`;
  for (const b of KNOWN_BRANDS) {
    if (b.match.test(hay)) {
      return { brandName: b.name, slug: b.slug } as unknown as {
        brandName: string;
        brandSlug: string;
      };
    }
  }
  if (rawCompany) {
    return { brandName: rawCompany, brandSlug: slugify(rawCompany) };
  }
  return { brandName: "Unbranded", brandSlug: "unbranded" };
}

export function categoriseProduct(
  input: CategorisationInput,
): CategorisationResult {
  const hay = [
    input.productName,
    input.sku ?? "",
    input.description ?? "",
    input.companyName ?? "",
    input.department ?? "",
    input.division ?? "",
    input.searchKeywords ?? "",
  ]
    .join(" ")
    .toLowerCase();

  // Resolve brand cleanly
  const rawCompany = (input.companyName ?? "").trim();
  let brandName = rawCompany || "Unbranded";
  let brandSlug = slugify(brandName);
  for (const b of KNOWN_BRANDS) {
    if (b.match.test(hay)) {
      brandName = b.name;
      brandSlug = b.slug;
      break;
    }
  }

  // 1. Exclusive Products (Handmade, Wekarigar, Terracotta & Natural Stone/Mosaics)
  if (
    /\b(wekarigar|terracotta|medallion|sculpture|mural|relief|bust|thinker|harmony duo|solitude|serene gaze|indus.*seal|royal darbar|tribal grace|sai baba|bal krishna|radha krishna|buddha|shiva medallion)\b/.test(
      hay,
    ) ||
    input.division === "handcrafted" ||
    input.division === "exclusive-products"
  ) {
    if (/\bmedallion\b/.test(hay) || input.department === "medallions") {
      return {
        mainCategory: "exclusive-products",
        categoryId: "cat-exclusive-products",
        subcategory: "sacred-medallions",
        subcategoryId: "sub-sacred-medallions",
        productType: "Circular Medallions",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (
      /\b(sculpture|bust|thinker|harmony duo|solitude|reader|family trio|freestanding)\b/.test(
        hay,
      ) ||
      input.department === "sculptures"
    ) {
      return {
        mainCategory: "exclusive-products",
        categoryId: "cat-exclusive-products",
        subcategory: "freestanding-sculptures",
        subcategoryId: "sub-sculptures",
        productType: /\bbust|thinker\b/.test(hay)
          ? "Sculpted Busts"
          : "Figurative Sculptures",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    return {
      mainCategory: "exclusive-products",
      categoryId: "cat-exclusive-products",
      subcategory: "wall-reliefs-murals",
      subcategoryId: "sub-wall-reliefs",
      productType: /\b(facade|grid|lobby)\b/.test(hay)
        ? "Architectural Facade Grids"
        : /\b(framed|plaque|mural|darbar)\b/.test(hay)
          ? "Framed Wall Murals"
          : "Terracotta Relief Tiles",
      brandName,
      brandSlug,
      confident: true,
    };
  }

  // 2. Bathroom Accessories (merged inside Sanitaryware & Bath Fittings)
  if (
    /\b(soap dish|soap dispenser|l\.?s\.?d|napkin ring|towel rod|towel rack|folding rack|folding rod|tumbler holder|paper holder|tissue|robe hook|rob hook|khutti|shaving mirror|grab bar|hand dryer|glass shelf|glass corner|glass self|ss304|avon touch|bath-accessories)\b/.test(
      hay,
    )
  ) {
    if (/\b(soap dish|soap dispenser|dispenser|l\.?s\.?d)\b/.test(hay) && !/\btumbler\b/.test(hay)) {
      const productType = /\b(dispenser|l\.?s\.?d)\b/.test(hay)
        ? "Liquid Soap Dispenser"
        : /\bglass\b/.test(hay)
          ? "Glass Soap Dish"
          : /\bdouble\b/.test(hay)
            ? "Double Soap Dish"
            : "Brass Soap Dish";
      return {
        mainCategory: "sanitaryware-bath-fittings",
        categoryId: "cat-sanitaryware-bath",
        subcategory: "soap-dishes-dispensers",
        subcategoryId: "sub-soap-dispensers",
        productType,
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (/\b(towel rod|towel rack|folding rack|folding rod|napkin ring)\b/.test(hay)) {
      const productType = /\btowel rack\b/.test(hay)
        ? "Towel Rack"
        : /\b(towel rod|folding rod)\b/.test(hay)
          ? "Towel Rod"
          : /\bfolding rack\b/.test(hay)
            ? "Folding Rack"
            : "Napkin Ring";
      return {
        mainCategory: "sanitaryware-bath-fittings",
        categoryId: "cat-sanitaryware-bath",
        subcategory: "towel-rods-racks-rings",
        subcategoryId: "sub-towel-racks",
        productType,
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (
      /\b(robe hook|rob hook|khutti|tumbler holder|paper holder|tissue|shaving mirror)\b/.test(
        hay,
      )
    ) {
      const productType = /\bshaving mirror\b/.test(hay)
        ? "Shaving Mirror"
        : /\bkhutti\b/.test(hay)
          ? "Khutti Hook"
          : /\b(robe hook|rob hook)\b/.test(hay)
            ? "Robe Hook"
            : /\b(paper holder|tissue)\b/.test(hay)
              ? "Tissue Paper Holder"
              : "Tumbler Holder";
      return {
        mainCategory: "sanitaryware-bath-fittings",
        categoryId: "cat-sanitaryware-bath",
        subcategory: "hooks-holders-mirrors",
        subcategoryId: "sub-hooks-mirrors",
        productType,
        brandName,
        brandSlug,
        confident: true,
      };
    }
    const productType = /\bhand dryer\b/.test(hay)
      ? "Automatic Hand Dryer"
      : /\bgrab bar\b/.test(hay)
        ? "Grab Bar"
        : /\bss304\b/.test(hay)
          ? "SS304 Shelf & Corner"
          : "Glass Shelf & Corner";
    return {
      mainCategory: "sanitaryware-bath-fittings",
      categoryId: "cat-sanitaryware-bath",
      subcategory: "shelves-corners-utility",
      subcategoryId: "sub-shelves-utility",
      productType,
      brandName,
      brandSlug,
      confident: true,
    };
  }

  // 3. Sanitaryware & Bath Fittings
  if (
    /\b(wash basin|basin|wall hung|one piece|toilet|commode|urinal|cistern|kitchen sink|geyser|water heater|water pump|rain shower|shower|faucet|mixer|diverter|angle cock|bib cock|sanitaryware|bath fitting)\b/.test(
      hay,
    )
  ) {
    if (
      /\b(wash basin|basin|wall hung|one piece|toilet|commode|urinal|cistern|kitchen sink|geyser|water heater|water pump|sanitaryware)\b/.test(
        hay,
      )
    ) {
      const productType = /\bwash basin|basin\b/.test(hay)
        ? "Wash Basins"
        : /\bwall hung\b/.test(hay)
          ? "Wall Hung Toilets"
          : /\bone piece\b/.test(hay)
            ? "One Piece Toilets"
            : /\bsink\b/.test(hay)
              ? "Kitchen Sinks"
              : /\b(geyser|heater|pump)\b/.test(hay)
                ? "Water Heaters & Pumps"
                : "Sanitaryware";
      return {
        mainCategory: "sanitaryware-bath-fittings",
        categoryId: "cat-sanitaryware-bath",
        subcategory: "sanitaryware",
        subcategoryId: "sub-sanitaryware",
        productType,
        brandName,
        brandSlug,
        confident: true,
      };
    }
    const productType = /\bshower\b/.test(hay)
      ? "Rain Showers"
      : /\b(mixer|diverter)\b/.test(hay)
        ? "Mixers & Diverters"
        : "Faucets & Taps";
    return {
      mainCategory: "sanitaryware-bath-fittings",
      categoryId: "cat-sanitaryware-bath",
      subcategory: "bath-fittings",
      subcategoryId: "sub-bath-fittings",
      productType,
      brandName,
      brandSlug,
      confident: true,
    };
  }

  // 4. Natural Stone & Mosaics (merged inside Exclusive Products)
  if (
    /\b(natural stone|desert glisten|bianco ora|travertine|basalt|cladding|stone veneer|mosaic|cobble|granite|quartz|italian marble)\b/.test(
      hay,
    )
  ) {
    const isMosaic = /\bmosaic\b/.test(hay);
    return {
      mainCategory: "exclusive-products",
      categoryId: "cat-exclusive-products",
      subcategory: isMosaic ? "stone-mosaics" : "natural-stone-cladding",
      subcategoryId: isMosaic ? "sub-stone-mosaics" : "sub-stone-cladding",
      productType: isMosaic ? "Stone Mosaics" : "Natural Stone Cladding",
      brandName,
      brandSlug,
      confident: true,
    };
  }

  // 5. Adhesives & Protection Sheets (skip if explicitly Basil Paints / Paints & Emulsions)
  if (
    brandSlug !== "basil-paints" &&
    !/\bpaints-emulsions\b/.test(hay) &&
    /\b(adhesive|epoxy|grout|waterproof|bubble guard|roff|tenax|awic|laticrete|protection sheet)\b/.test(
      hay,
    )
  ) {
    return {
      mainCategory: "adhesives-protection-sheets",
      categoryId: "cat-adhesives-protection",
      subcategory: "adhesives-protection",
      subcategoryId: "sub-waterproofing-sheets",
      productType: /\bbubble guard|protection\b/.test(hay)
        ? "Floor Protection Sheets"
        : "Tile Adhesives & Epoxy",
      brandName,
      brandSlug,
      confident: true,
    };
  }

  // 6. Paints & Emulsions
  if (
    brandSlug === "basil-paints" ||
    /\b(paint|emulsion|primer|putty|distemper|enamel|interior coating|exterior coating|texture paint|waterproofing)\b/.test(
      hay,
    )
  ) {
    if (/\bprimer\b/.test(hay)) {
      return {
        mainCategory: "paints-emulsions",
        categoryId: "cat-paints-emulsions",
        subcategory: "primer",
        subcategoryId: "sub-primer",
        productType: "Primer",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (/\bputty\b/.test(hay)) {
      return {
        mainCategory: "paints-emulsions",
        categoryId: "cat-paints-emulsions",
        subcategory: "putty",
        subcategoryId: "sub-putty",
        productType: "Putty",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (/\bdistemper\b/.test(hay)) {
      return {
        mainCategory: "paints-emulsions",
        categoryId: "cat-paints-emulsions",
        subcategory: "distemper",
        subcategoryId: "sub-distemper",
        productType: "Distemper",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (/\bwaterproof|damp\s*protect\b/.test(hay)) {
      return {
        mainCategory: "paints-emulsions",
        categoryId: "cat-paints-emulsions",
        subcategory: "waterproofing",
        subcategoryId: "sub-waterproofing",
        productType: "Waterproofing",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (/\bexterior\b/.test(hay)) {
      return {
        mainCategory: "paints-emulsions",
        categoryId: "cat-paints-emulsions",
        subcategory: "exterior-emulsion",
        subcategoryId: "sub-exterior-emulsion",
        productType: "Exterior Emulsion",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (/\binterior\b/.test(hay)) {
      return {
        mainCategory: "paints-emulsions",
        categoryId: "cat-paints-emulsions",
        subcategory: "interior-emulsion",
        subcategoryId: "sub-interior-emulsion",
        productType: "Interior Emulsion",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    return {
      mainCategory: "paints-emulsions",
      categoryId: "cat-paints-emulsions",
      subcategory: "interior-exterior-paints",
      subcategoryId: "sub-interior-exterior-paints",
      productType: "Interior & Exterior Emulsions",
      brandName,
      brandSlug,
      confident: true,
    };
  }

  // 7. Tiles (Slabs, Designer & Floor/Wall Tiles)
  if (
    /\b(porcelain slab|statuario|gvt|pgvt|vitrified|floor tile|wall tile|moroccan|wooden plank|paver|tile)\b/.test(
      hay,
    )
  ) {
    if (/\b(slab|3000|2600|2400)\b/.test(hay)) {
      return {
        mainCategory: "tiles",
        categoryId: "cat-tiles",
        subcategory: "porcelain-slabs",
        subcategoryId: "sub-porcelain-slabs",
        productType: "Porcelain Slabs",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    if (/\b(moroccan|designer|elevation|plank)\b/.test(hay)) {
      return {
        mainCategory: "tiles",
        categoryId: "cat-tiles",
        subcategory: "designer-moroccan-tiles",
        subcategoryId: "sub-designer-tiles",
        productType: "Designer & Moroccan Tiles",
        brandName,
        brandSlug,
        confident: true,
      };
    }
    return {
      mainCategory: "tiles",
      categoryId: "cat-tiles",
      subcategory: "floor-wall-tiles",
      subcategoryId: "sub-floor-wall-tiles",
      productType: "Floor & Wall Tiles",
      brandName,
      brandSlug,
      confident: true,
    };
  }

  // 6. Uncertain -> Uncategorised (never randomly assign)
  return {
    mainCategory: "uncategorised",
    categoryId: "cat-uncategorised",
    subcategory: "uncategorised-items",
    subcategoryId: "sub-uncategorised",
    productType: "Uncategorised",
    brandName,
    brandSlug,
    confident: false,
  };
}
