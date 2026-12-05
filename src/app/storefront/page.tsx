import { PRODUCTS, SHOWROOMS } from "@/data/catalog";
import { CatalogExperience } from "@/components/CatalogExperience";

export default function StorefrontPage() {
  return (
    <CatalogExperience initialProducts={PRODUCTS} showrooms={SHOWROOMS} />
  );
}
