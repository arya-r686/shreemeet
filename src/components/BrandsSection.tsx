const TILE_SUPPLIERS = [
  { name: "Kajaria", logo: "/images/brands/tile-kajaria.png", darkTile: false },
  { name: "Johnson", logo: "/images/brands/tile-johnson.png", darkTile: false },
  { name: "Somany", logo: "/images/brands/tile-somany.png", darkTile: false },
  { name: "Varmora", logo: "/images/brands/tile-varmora.png", darkTile: false },
  { name: "Qutone", logo: "/images/brands/tile-qutone.png", darkTile: false },
  { name: "Simpolo", logo: "/images/brands/tile-simpolo.png", darkTile: false },
  { name: "HindWare", logo: "/images/brands/tile-hindware.png", darkTile: true },
];

const SANITARY_SUPPLIERS = [
  { name: "CERA", logo: "/images/brands/san-cera.png", darkTile: false },
  { name: "Jaquar", logo: "/images/brands/san-jaquar.png", darkTile: false },
  { name: "Gravity", logo: "/images/brands/san-gravity.png", darkTile: false },
  { name: "Parryware", logo: "/images/brands/san-parryware.png", darkTile: false },
  { name: "Goldline", logo: "/images/brands/san-goldline.png", darkTile: false },
  { name: "Plumber Bathware", logo: "/images/brands/san-plumber.png", darkTile: false },
  { name: "Astral Bathware", logo: "/images/brands/san-astral.png", darkTile: false },
  { name: "Stout", logo: "/images/brands/san-stout.png", darkTile: false },
  { name: "Nirali", logo: "/images/brands/san-nirali.png", darkTile: false },
  { name: "Futura", logo: "/images/brands/san-futura.png", darkTile: false },
  { name: "Wellvit", logo: "/images/brands/san-wellvit.png", darkTile: false },
  { name: "Classy Ceramics", logo: "/images/brands/san-classy.png", darkTile: false },
  { name: "Clayco", logo: "/images/brands/san-clayco.png", darkTile: false },
  { name: "Aqutop Ceramic", logo: "/images/brands/san-aqutop.png", darkTile: false },
  { name: "Aquant", logo: "/images/brands/san-aquant.png", darkTile: true },
  { name: "Bell Sanitary Wares", logo: "/images/brands/san-bell.png", darkTile: false },
];

const WATER_PUMP_BRANDS = ["Crompton", "Shree", "KraftTech", "V-Guard"];

const WATER_GEYSER_SUPPLIERS = [
  { name: "Venus", logo: "/images/brands/geyser-venus.png" },
  { name: "Racold", logo: "/images/brands/geyser-racold.png" },
  { name: "A.O. Smith", logo: "/images/brands/geyser-aosmith.png" },
  { name: "Kenstar", logo: "/images/brands/geyser-kenstar.png" },
];

const CERTIFICATES = [
  { id: "indiamart", src: "/images/certificates/cert-indiamart.jpg", alt: "IndiaMART TrustSEAL Certificate" },
  { id: "astral", src: "/images/certificates/cert-astral.jpg", alt: "Astral Bathware Certificate" },
  { id: "nmstwa", src: "/images/certificates/cert-nmstwa.jpg", alt: "NMSTWA Membership Certificate" },
  { id: "roff-partner", src: "/images/certificates/cert-roff-partner.jpg", alt: "Roff & Tenax Authorized Trade Partner" },
  { id: "roff-trust", src: "/images/certificates/cert-roff-trust.jpg", alt: "Roff Leadership & Industry Trust" },
];

export function BrandsSection() {
  return (
    <section
      id="brands"
      className="py-6 sm:py-gutter-xl bg-black text-on-surface-dark border-b border-champagne-gold"
    >
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-page-margin flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-0.5">
          <span className="font-mono text-mono-sm uppercase text-champagne-gold">
            Authorized Brand Ecosystem
          </span>
          <h2 className="font-headline text-headline-md text-on-surface-dark">
            Authorized Brands &amp; Trade Certifications
          </h2>
        </div>

        {/* 1. OUR TILES COLLECTION SUPPLIERS */}
        <div className="rounded-md bg-[#0E1014] border border-outline/60 p-3 sm:p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between border-b border-outline/40 pb-gutter-xs gap-2">
            <h3 className="font-headline text-body-md sm:text-title-md text-champagne-gold">
              Our Tiles Collection Suppliers
            </h3>
            <span className="font-mono text-[10px] sm:text-mono-sm text-on-surface-dark-elevated shrink-0">
              7 Leading Tile Brands
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 sm:gap-gutter-sm">
            {TILE_SUPPLIERS.map((brand) => (
              <div
                key={brand.name}
                className="flex flex-col items-center gap-1 group min-w-0"
              >
                <div
                  className={`w-full max-w-[84px] h-12 sm:h-16 rounded-sm border border-outline/50 group-hover:border-champagne-gold transition-colors p-1 sm:p-1.5 flex items-center justify-center ${
                    brand.darkTile ? "bg-black" : "bg-white"
                  }`}
                >
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="font-label text-[11px] text-on-surface-dark-elevated group-hover:text-champagne-gold transition-colors text-center">
                  {brand.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 2. SANITARY WARE AND FITTINGS SUPPLIERS */}
        <div className="rounded-md bg-[#0E1014] border border-outline/60 p-3 sm:p-gutter-md flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between border-b border-outline/40 pb-gutter-xs gap-2">
            <h3 className="font-headline text-body-md sm:text-title-md text-champagne-gold">
              Sanitary Ware and Fittings Suppliers
            </h3>
            <span className="font-mono text-[10px] sm:text-mono-sm text-on-surface-dark-elevated shrink-0">
              16 Authorised Brands
            </span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 sm:gap-gutter-xs">
            {SANITARY_SUPPLIERS.map((brand) => (
              <div
                key={brand.name}
                title={brand.name}
                className={`h-11 sm:h-14 rounded-sm border border-outline/50 hover:border-champagne-gold transition-colors p-1 sm:p-1.5 flex items-center justify-center ${
                  brand.darkTile ? "bg-black" : "bg-white"
                }`}
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>

        {/* 3. WATER PUMPS & WATER GEYSERS (COMPACT SIDE-BY-SIDE) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
          <div className="rounded-md bg-[#0E1014] border border-outline/60 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between border-b border-outline/40 pb-gutter-xs">
              <h3 className="font-headline text-title-md text-champagne-gold">
                Water Pumps
              </h3>
              <span className="font-mono text-mono-sm text-on-surface-dark-elevated">
                Booster &amp; Domestic
              </span>
            </div>
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="grid grid-cols-2 gap-gutter-xs flex-1">
                {WATER_PUMP_BRANDS.map((name) => (
                  <div
                    key={name}
                    className="rounded-sm bg-black border border-outline/60 hover:border-champagne-gold transition-colors px-gutter-sm py-1.5 text-center font-title text-body-sm text-on-surface-dark"
                  >
                    {name}
                  </div>
                ))}
              </div>
              <div className="w-16 h-20 rounded-sm bg-white p-1 flex items-center justify-center shrink-0">
                <img
                  src="/images/brands/pump-crompton.png"
                  alt="Water Booster Pump"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
          </div>

          <div className="rounded-md bg-[#0E1014] border border-outline/60 p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between border-b border-outline/40 pb-gutter-xs">
              <h3 className="font-headline text-title-md text-champagne-gold">
                Water Geysers
              </h3>
              <span className="font-mono text-mono-sm text-on-surface-dark-elevated">
                Instant &amp; Storage Heaters
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 sm:gap-gutter-xs">
              {WATER_GEYSER_SUPPLIERS.map((brand) => (
                <div
                  key={brand.name}
                  title={brand.name}
                  className="h-11 sm:h-14 rounded-sm bg-white border border-outline/50 hover:border-champagne-gold transition-colors p-1 sm:p-1.5 flex items-center justify-center"
                >
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. CERTIFICATIONS (5 SIDE BY SIDE, COMPACT, NO TEXT) */}
        <div className="rounded-md bg-[#0E1014] border border-champagne-gold/70 p-3 sm:p-gutter-md flex flex-col gap-gutter-sm">
          <h3 className="font-headline text-body-md sm:text-title-md text-champagne-gold">
            Certifications
          </h3>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-gutter-sm items-center">
            {CERTIFICATES.map((cert) => (
              <div
                key={cert.id}
                className="h-20 sm:h-28 rounded-sm bg-black/60 border border-outline/50 p-1 flex items-center justify-center overflow-hidden"
              >
                <img
                  src={cert.src}
                  alt={cert.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
