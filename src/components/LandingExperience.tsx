"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ShowroomWalkthrough } from "./ShowroomWalkthrough";
import { ExclusiveSeriesShowcase } from "./ExclusiveSeriesShowcase";

export function LandingExperience() {
  const router = useRouter();
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const navigatingRef = useRef(false);
  const [showFloatingCta, setShowFloatingCta] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const targetEl = document.getElementById("exclusive-collection");
      if (!targetEl) return;
      const rect = targetEl.getBoundingClientRect();
      // Hide once the exclusive collection section reaches the viewport
      setShowFloatingCta(rect.top > window.innerHeight * 0.6);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavigateStorefront = (categorySlug?: string) => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;

    const target = categorySlug
      ? `/storefront?category=${encodeURIComponent(categorySlug)}`
      : "/storefront";

    if (curtainRef.current) {
      gsap.to(curtainRef.current, {
        opacity: 1,
        duration: 0.4,
        ease: "power2.inOut",
        onComplete: () => {
          window.scrollTo(0, 0);
          router.push(target);
        },
      });
    } else {
      window.scrollTo(0, 0);
      router.push(target);
    }
  };

  return (
    <div className="bg-black text-white w-full overflow-x-hidden">
      {/* Stage 1: Architectural Walkthrough (pinned, unpins at 100%) */}
      <ShowroomWalkthrough />

      {/* Stage 2: Exclusive Stone Carved & Handcrafted Series Showcase */}
      <div id="exclusive-collection">
        <ExclusiveSeriesShowcase />
      </div>

      {/* Stage 3: End-of-Page Storefront Transition Band */}
      <section
        aria-label="Stage 3: Go to Storefront"
        className="min-h-[45vh] bg-[#0A0A0A] border-t border-white/15 flex items-center justify-center px-5 sm:px-8 py-16 text-center"
      >
        <div className="max-w-2xl mx-auto flex flex-col items-center gap-5">
          <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#E5DEC9]">
            SHREEMEET ENTERPRISES • MAHI MEET NX
          </span>
          <h2 className="font-headline text-3xl sm:text-5xl text-[#F5F2EB] leading-tight">
            Explore Our Complete Retail &amp; Wholesale Storefront
          </h2>
          <p className="font-body text-sm sm:text-base text-[#F5F2EB]/75 max-w-xl">
            Browse all five tile &amp; bathware divisions, authorised
            international brands, and showroom directions.
          </p>
          <button
            type="button"
            onClick={() => handleNavigateStorefront()}
            className="mt-2 border border-white bg-white text-black px-8 py-4 font-mono text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            GO TO STOREFRONT →
          </button>

          {/* Compact Side-by-Side Showroom Locations */}
          <div className="mt-8 w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
            <div className="border border-white/20 bg-black/50 p-4 flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <img
                  src="/images/logos/shreemeet-logo.png"
                  alt="Shreemeet Enterprises"
                  className="h-9 w-fit object-contain rounded-sm"
                />
                <p className="font-body text-xs text-[#F5F2EB]/80 leading-relaxed">
                  A1-90/3 &amp; 4, Sector 21, Turbhe, Navi Mumbai – 400705
                </p>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Shreemeet+Enterprises+Turbhe+Navi+Mumbai+400705"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit border border-white/50 px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] uppercase text-[#F5F2EB] hover:bg-white hover:text-black transition-colors"
              >
                Open in Google Maps →
              </a>
            </div>

            <div className="border border-white/20 bg-black/50 p-4 flex flex-col justify-between gap-3">
              <div className="flex flex-col gap-2">
                <img
                  src="/images/logos/mahimeet-logo.png"
                  alt="Mahi Meet NX Showroom"
                  className="h-9 w-fit object-contain rounded-sm"
                />
                <p className="font-body text-xs text-[#F5F2EB]/80 leading-relaxed">
                  Boisar, Saravali, Maharashtra – 401501
                </p>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=QQF3%2B6G+Boisar+Maharashtra"
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit border border-white/50 px-3.5 py-2 font-mono text-[10px] tracking-[0.14em] uppercase text-[#F5F2EB] hover:bg-white hover:text-black transition-colors"
              >
                Open in Google Maps →
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Quick-Access "EXCLUSIVE COLLECTION" Button */}
      <button
        type="button"
        onClick={() => {
          const targetEl = document.getElementById("exclusive-collection");
          if (!targetEl) return;

          if (curtainRef.current) {
            gsap.to(curtainRef.current, {
              opacity: 1,
              duration: 0.3,
              ease: "power2.inOut",
              onComplete: () => {
                targetEl.scrollIntoView({ behavior: "instant" as ScrollBehavior });
                gsap.to(curtainRef.current, {
                  opacity: 0,
                  duration: 0.35,
                  ease: "power2.out",
                });
              },
            });
          } else {
            targetEl.scrollIntoView({ behavior: "instant" as ScrollBehavior });
          }
        }}
        aria-label="Scroll to Exclusive Collection"
        className={`group fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 overflow-hidden rounded-full border border-[#E5DEC9]/40 bg-black/75 backdrop-blur-md px-5 py-3 sm:px-6 sm:py-3.5 text-[#F5F2EB] shadow-[0_8px_32px_rgba(0,0,0,0.65)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#E5DEC9] hover:bg-black/90 hover:shadow-[0_12px_36px_rgba(229,222,201,0.18)] active:translate-y-0 cursor-pointer ${
          showFloatingCta
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        {/* Subtle ambient shimmer sweep */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#E5DEC9]/15 to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-full"
        />
        <span className="relative flex items-center gap-2.5 font-mono text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#E5DEC9] animate-pulse" />
          <span>EXCLUSIVE COLLECTION</span>
          <span className="inline-block transition-transform duration-300 ease-out group-hover:translate-y-0.5">
            ↓
          </span>
        </span>
      </button>

      {/* 400ms Architectural Transition Curtain */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 bg-black opacity-0"
      />
    </div>
  );
}
