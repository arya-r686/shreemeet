"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

interface ShowroomWalkthroughProps {
  scenesBaseUrl?: string;
}

interface SceneConfig {
  id: string;
  filename: string;
  alt: string;
  eyebrow: string;
  headline: string;
  subtext: string;
  prompt?: string;
}

const SCENES: SceneConfig[] = [
  {
    id: "scene-1",
    filename: "scene-1.jpg",
    alt: "Shreemeet Enterprises Showroom Entrance & Patio Threshold",
    eyebrow: "01 / 05 • SHREEMEET ENTERPRISES • MAHI MEET NX",
    headline: "SURFACES THAT DEFINE ARCHITECTURE",
    subtext:
      "Direct retail & wholesale house for imported slabs, vitrified tiles, natural stone, and luxury bathware in Navi Mumbai.",
    prompt: "SCROLL TO TOUR THE SHOWROOM ↓",
  },
  {
    id: "scene-2",
    filename: "scene-2.jpg",
    alt: "Inner Foyer Split-Face Quartzite Column & Feature Wall",
    eyebrow: "02 / 05 • NATURAL STONE & ELEVATION",
    headline: "SPLIT-FACE QUARTZITE & GRANITE",
    subtext:
      "Hand-selected natural stone cladding, elevation panels, and precision-cut granite built for timeless feature walls.",
  },
  {
    id: "scene-3",
    filename: "scene-3.jpg",
    alt: "Double-Height Living Pavilion with Book-Matched Calacatta Gold Slab",
    eyebrow: "03 / 05 • IMPORTED LARGE-FORMAT PORCELAIN",
    headline: "BOOK-MATCHED CALACATTA & VITRIFIED TILES",
    subtext:
      "Seamless 1200×2400mm marble slabs, high-gloss & matte floor tiles engineered for expansive, zero-clutter living spaces.",
  },
  {
    id: "scene-4",
    filename: "scene-4.jpg",
    alt: "Culinary Space with Pietra Gray Waterfall Island Monolith",
    eyebrow: "04 / 05 • COUNTERTOPS & BONDING SYSTEMS",
    headline: "MONOLITH COUNTERTOPS & EPOXY GROUTS",
    subtext:
      "Stain-proof Pietra Gray waterfall slabs paired with industrial-grade tile adhesives, epoxy grouts, and waterproofing.",
  },
  {
    id: "scene-5",
    filename: "scene-5.jpg",
    alt: "Glass-Framed Master Spa Sanctuary with Fluted Limestone & Bathware",
    eyebrow: "05 / 05 • AUTHORISED SANITARY & BATHWARE",
    headline: "CERA & JAQUAR BATHROOM SANCTUARIES",
    subtext:
      "Fluted limestone wet-walls, anti-slip R10 spa flooring, and complete sanitaryware & designer fittings under one roof.",
  },
];

export function ShowroomWalkthrough({
  scenesBaseUrl = process.env.NEXT_PUBLIC_WALKTHROUGH_FRAMES_URL ||
    "/walkthrough-scenes",
}: ShowroomWalkthroughProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRefs = useRef<(HTMLDivElement | null)[]>([]);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [activeSceneIndex, setActiveSceneIndex] = useState(0);

  const cleanBase = scenesBaseUrl.replace(/\/$/, "");
  const activeScene = SCENES[activeSceneIndex] ?? SCENES[0];

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const container = containerRef.current;
    if (!container) return;

    const els = sceneRefs.current;
    if (els.some((el) => !el)) return;

    const [s1, s2, s3, s4, s5] = els;

    gsap.set(s1, { opacity: 1, scale: 1.04, xPercent: 0, yPercent: 0 });
    gsap.set(s2, { opacity: 0, scale: 0.96, xPercent: 0, yPercent: 0 });
    gsap.set(s3, { opacity: 0, scale: 1.07, xPercent: 5, yPercent: 0 });
    gsap.set(s4, { opacity: 0, scale: 0.95, xPercent: 0, yPercent: 0 });
    gsap.set(s5, {
      opacity: 0,
      scale: 1.09,
      xPercent: 0,
      yPercent: 0,
      clipPath: "inset(8% 18% 8% 18%)",
    });

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
    });

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    let lastIdx = 0;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: "top top",
        end: "+=3000",
        pin: true,
        pinSpacing: true,
        scrub: 0.45,
        snap: {
          snapTo: [0, 0.25, 0.5, 0.75, 1.0],
          duration: { min: 0.5, max: 0.8 },
          delay: 0.04,
          ease: "power3.inOut",
        },
        onUpdate: (self) => {
          const p = Math.max(0, Math.min(1, self.progress));
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
          }
          const idx = Math.min(
            SCENES.length - 1,
            Math.max(0, Math.round(p * (SCENES.length - 1))),
          );
          if (idx !== lastIdx) {
            lastIdx = idx;
            setActiveSceneIndex(idx);
          }
        },
      },
    });

    // 1. Scene 1 -> Scene 2: Forward Entry Glide
    tl.to(
      s1,
      { scale: 1.18, opacity: 0, duration: 1, ease: "power3.inOut" },
      0,
    ).to(
      s2,
      { scale: 1.04, opacity: 1, duration: 1, ease: "power3.inOut" },
      0,
    );

    // 2. Scene 2 -> Scene 3: Lateral Architectural Pan & Reveal
    tl.to(
      s2,
      {
        xPercent: -6,
        scale: 1.07,
        opacity: 0,
        duration: 1,
        ease: "power3.inOut",
      },
      1,
    ).to(
      s3,
      {
        xPercent: 0,
        scale: 1.04,
        opacity: 1,
        duration: 1,
        ease: "power3.inOut",
      },
      1,
    );

    // 3. Scene 3 -> Scene 4: Diagonal Archway Walkthrough
    tl.to(
      s3,
      {
        xPercent: -4,
        yPercent: -2,
        scale: 1.2,
        opacity: 0,
        duration: 1,
        ease: "power3.inOut",
      },
      2,
    ).to(
      s4,
      { scale: 1.04, opacity: 1, duration: 1, ease: "power3.inOut" },
      2,
    );

    // 4. Scene 4 -> Scene 5: Glass-Door Aperture Wipe & Settle
    tl.to(
      s4,
      { opacity: 0, scale: 1.08, duration: 1, ease: "power3.inOut" },
      3,
    ).to(
      s5,
      {
        clipPath: "inset(0% 0% 0% 0%)",
        scale: 1.04,
        opacity: 1,
        duration: 1,
        ease: "power3.inOut",
      },
      3,
    );

    return () => {
      gsap.ticker.remove(tick);
      tl.scrollTrigger?.kill();
      tl.kill();
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (!overlayRef.current) return;
    gsap.fromTo(
      overlayRef.current,
      { opacity: 0, y: 22 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" },
    );
  }, [activeSceneIndex]);

  return (
    <section
      aria-label="Stage 1: Architectural Walkthrough"
      className="relative w-full bg-black text-white select-none"
    >
      <div
        ref={containerRef}
        className="relative w-screen h-screen overflow-hidden bg-black"
      >
        {/* 5 Lossless Native-Resolution Scene Layers */}
        {SCENES.map((scene, idx) => (
          <div
            key={scene.id}
            ref={(el) => {
              sceneRefs.current[idx] = el;
            }}
            style={{ zIndex: idx + 1 }}
            className="absolute inset-0 w-full h-full will-change-transform"
          >
            <img
              src={`${cleanBase}/${scene.filename}`}
              alt={scene.alt}
              loading="eager"
              decoding="async"
              style={{
                imageRendering:
                  "high-quality" as React.CSSProperties["imageRendering"],
              }}
              className="w-full h-full object-cover"
            />
          </div>
        ))}

        {/* Subtle Bottom-Left Readability Scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/10 to-black/35"
        />

        {/* Top-Center Floating Large Glassmorphism Brand Logos */}
        <header className="pointer-events-none absolute top-0 inset-x-0 z-20 flex items-center justify-center px-4 pt-5 sm:pt-7">
          <div className="pointer-events-auto inline-flex items-center gap-3 sm:gap-5 rounded-2xl sm:rounded-3xl bg-white/15 backdrop-blur-md border border-white/30 px-4 py-2.5 sm:px-6 sm:py-3.5 shadow-2xl w-fit">
            <img
              src="/images/logos/shreemeet-logo.png"
              alt="Shreemeet Enterprises"
              className="h-10 sm:h-14 md:h-16 w-auto object-contain rounded-sm"
            />
            <span className="h-8 sm:h-10 w-px bg-white/35" aria-hidden="true" />
            <img
              src="/images/logos/mahimeet-logo.png"
              alt="Mahi Meet NX"
              className="h-10 sm:h-14 md:h-16 w-auto object-contain rounded-sm"
            />
          </div>
        </header>

        {/* Choreographed Monochrome Editorial Typography (Bottom-Left) */}
        <div
          ref={overlayRef}
          className="pointer-events-none absolute left-4 sm:left-8 lg:left-12 bottom-10 sm:bottom-12 z-20 w-[calc(100vw-2rem)] max-w-xl"
          style={{ textShadow: "0 2px 24px rgba(0, 0, 0, 0.75)" }}
        >
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-white/85">
            {activeScene.eyebrow}
          </p>
          <h2 className="font-headline text-2xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white mt-1.5 leading-[1.02]">
            {activeScene.headline}
          </h2>
          <p className="font-body text-xs sm:text-sm text-white/90 mt-2.5 max-w-lg leading-relaxed">
            {activeScene.subtext}
          </p>
          {activeScene.prompt && (
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-white/90 mt-3 border-t border-white/25 pt-2 inline-block">
              {activeScene.prompt}
            </p>
          )}
        </div>

        {/* 1px Bottom Progress Bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 inset-x-0 z-30 h-px bg-white/20"
        >
          <div
            ref={progressBarRef}
            style={{ transform: "scaleX(0)", transformOrigin: "left" }}
            className="h-full w-full bg-white will-change-transform"
          />
        </div>
      </div>
    </section>
  );
}
