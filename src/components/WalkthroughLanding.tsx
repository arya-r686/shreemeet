"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export type FramePattern = "ezgif-0.033" | "ezgif-0.03" | "numbered";

interface WalkthroughLandingProps {
  framesBaseUrl?: string;
  totalFrames?: number;
  framePattern?: FramePattern;
}

interface ChapterInfo {
  id: string;
  label: string;
  title: string;
  min: number;
  max: number;
}

interface MaterialPin {
  id: string;
  name: string;
  categorySlug: string;
  categoryLabel: string;
  spec: string;
  min: number;
  max: number;
  xPercent: number;
  yPercent: number;
}

const CHAPTERS: ChapterInfo[] = [
  {
    id: "01",
    label: "01 / COURTYARD & FOYER",
    title: "CRAFTED IN STONE, BUILT FOR LIVING",
    min: 0.0,
    max: 0.24,
  },
  {
    id: "02",
    label: "02 / LIVING PAVILION",
    title: "BOOK-MATCHED MONOLITH SURFACES",
    min: 0.25,
    max: 0.54,
  },
  {
    id: "03",
    label: "03 / CULINARY SPACE",
    title: "SEAMLESS LARGE-FORMAT PORCELAIN",
    min: 0.55,
    max: 0.78,
  },
  {
    id: "04",
    label: "04 / SPA SANCTUARY",
    title: "ARCHITECTURAL FLUTED TEXTURES",
    min: 0.79,
    max: 1.0,
  },
];

const MATERIAL_PINS: MaterialPin[] = [
  {
    id: "pin-quartzite",
    name: "Split-Face Quartzite Stone Mosaic",
    categorySlug: "natural-stone-mosaics",
    categoryLabel: "Natural Stone & Mosaics",
    spec: "Hand-split natural stone cladding for exterior facades & entry foyers.",
    min: 0.04,
    max: 0.23,
    xPercent: 28,
    yPercent: 48,
  },
  {
    id: "pin-calacatta",
    name: "Book-Matched Calacatta Gold Slab",
    categorySlug: "tiles",
    categoryLabel: "Tiles & Imported Slabs",
    spec: "Large-format book-matched porcelain slab with warm gold veining.",
    min: 0.26,
    max: 0.53,
    xPercent: 52,
    yPercent: 42,
  },
  {
    id: "pin-pietra",
    name: "Pietra Gray Waterfall Slab",
    categorySlug: "tiles",
    categoryLabel: "Tiles & Imported Slabs",
    spec: "Seamless monolithic kitchen island & waterfall surface in matte pietra.",
    min: 0.56,
    max: 0.77,
    xPercent: 64,
    yPercent: 55,
  },
  {
    id: "pin-fluted",
    name: "Fluted Beige Limestone & Quartzite",
    categorySlug: "natural-stone-mosaics",
    categoryLabel: "Natural Stone & Mosaics",
    spec: "Architectural fluted stone wall reliefs paired with spa sanitaryware.",
    min: 0.8,
    max: 0.96,
    xPercent: 38,
    yPercent: 46,
  },
];

function buildFrameUrl(
  baseUrl: string,
  index: number,
  pattern: FramePattern,
): string {
  const cleanBase = baseUrl.replace(/\/$/, "");
  if (pattern === "numbered") {
    return `${cleanBase}/frame_${String(index + 1).padStart(4, "0")}.webp`;
  }
  if (pattern === "ezgif-0.03") {
    return `${cleanBase}/frame_${String(index).padStart(3, "0")}_delay-0.03s.webp`;
  }
  return `${cleanBase}/frame_${String(index).padStart(3, "0")}_delay-0.033s.webp`;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cw: number,
  ch: number,
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;

  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  const dx = (cw - dw) * 0.5;
  const dy = (ch - dh) * 0.5;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, dx, dy, dw, dh);
}

export function WalkthroughLanding({
  framesBaseUrl = process.env.NEXT_PUBLIC_WALKTHROUGH_FRAMES_URL ||
    "/walkthrough-frames",
  totalFrames = 182,
  framePattern = "ezgif-0.033",
}: WalkthroughLandingProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const navigatingRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [activePin, setActivePin] = useState<MaterialPin | null>(null);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  const navigateToStorefront = (categorySlug?: string) => {
    if (navigatingRef.current) return;
    navigatingRef.current = true;

    const target = categorySlug
      ? `/storefront?category=${encodeURIComponent(categorySlug)}`
      : "/storefront";

    if (curtainRef.current) {
      gsap.to(curtainRef.current, {
        opacity: 1,
        duration: 0.45,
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

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const images: HTMLImageElement[] = new Array(totalFrames);
    let currentFrame = 0;
    let targetFrame = 0;
    let lastRenderedKey = "";
    let dpr = Math.min(window.devicePixelRatio || 1, 3);
    let cw = window.innerWidth;
    let ch = window.innerHeight;

    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      cw = window.innerWidth;
      ch = window.innerHeight;
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      canvas.style.width = `${cw}px`;
      canvas.style.height = `${ch}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      lastRenderedKey = "";
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Preload all frames; draw frame 0 immediately on load
    for (let i = 0; i < totalFrames; i++) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.src = buildFrameUrl(framesBaseUrl, i, framePattern);
      if (i === 0) {
        img.onload = () => {
          setFirstFrameReady(true);
          ctx.globalAlpha = 1;
          drawCoverImage(ctx, img, cw, ch);
        };
      }
      images[i] = img;
    }

    const lenis = new Lenis({
      duration: 1.25,
      smoothWheel: true,
    });

    const onLenisScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onLenisScroll);

    const trigger = ScrollTrigger.create({
      trigger: container,
      start: "top top",
      end: "+=3800",
      pin: true,
      scrub: true,
      onUpdate: (self) => {
        const p = Math.max(0, Math.min(1, self.progress));
        targetFrame = p * (totalFrames - 1);
        setProgress(p);
      },
    });

    const tick = (time: number) => {
      lenis.raf(time * 1000);

      // Exponential Steadicam damping; snap when stationary to eliminate ghosting
      const isSettled = Math.abs(targetFrame - currentFrame) < 0.015;
      if (isSettled) {
        currentFrame = targetFrame;
      } else {
        currentFrame += (targetFrame - currentFrame) * 0.085;
      }

      const baseIdx = Math.max(
        0,
        Math.min(totalFrames - 1, Math.floor(currentFrame)),
      );
      const nextIdx = Math.min(totalFrames - 1, baseIdx + 1);
      const blendFactor = isSettled
        ? 0
        : Math.max(0, Math.min(1, currentFrame - baseIdx));
      const renderKey = `${baseIdx}:${blendFactor.toFixed(3)}:${cw}x${ch}`;

      if (renderKey !== lastRenderedKey) {
        const baseImg = images[baseIdx];
        const nextImg = images[nextIdx];

        if (baseImg && baseImg.complete && baseImg.naturalWidth > 0) {
          ctx.globalAlpha = 1;
          drawCoverImage(ctx, baseImg, cw, ch);

          if (
            nextIdx !== baseIdx &&
            blendFactor > 0.01 &&
            nextImg &&
            nextImg.complete &&
            nextImg.naturalWidth > 0
          ) {
            ctx.globalAlpha = blendFactor;
            drawCoverImage(ctx, nextImg, cw, ch);
            ctx.globalAlpha = 1;
          }
          lastRenderedKey = renderKey;
        }
      }
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      gsap.ticker.remove(tick);
      trigger.kill();
      lenis.off("scroll", onLenisScroll);
      lenis.destroy();
    };
  }, [framesBaseUrl, totalFrames, framePattern]);

  const activeChapter =
    CHAPTERS.find((ch) => progress >= ch.min && progress <= ch.max) ??
    CHAPTERS[0];

  const visiblePins = MATERIAL_PINS.filter(
    (pin) => progress >= pin.min && progress <= pin.max,
  );

  const percent = Math.round(progress * 100);
  const showEndCta = progress >= 0.94;

  return (
    <div className="bg-black text-white min-h-screen w-full overflow-x-hidden select-none">
      <div
        ref={containerRef}
        className="relative w-screen h-screen overflow-hidden bg-black"
      >
        {/* Real-time SVG Unsharp-Mask Filter for Architectural Stone & Grout Sharpness */}
        <svg className="sr-only" aria-hidden="true">
          <defs>
            <filter id="architectural-sharpen">
              <feConvolveMatrix
                order="3"
                kernelMatrix="0 -0.35 0 -0.35 2.4 -0.35 0 -0.35 0"
                preserveAlpha="true"
              />
            </filter>
          </defs>
        </svg>

        {/* 60fps Sub-Frame Cross-Blended Canvas */}
        <canvas
          ref={canvasRef}
          aria-label="Architectural Showroom Walkthrough"
          style={{
            filter: "url(#architectural-sharpen) contrast(1.04) saturate(1.04)",
          }}
          className="block w-full h-full"
        />

        {!firstFrameReady && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black text-white font-mono text-xs tracking-[0.2em] uppercase">
            Loading Architectural Walkthrough...
          </div>
        )}

        {/* Top Floating HUD */}
        <header className="pointer-events-none absolute top-0 inset-x-0 z-20 flex items-center justify-between px-4 sm:px-8 pt-4 sm:pt-5 gap-3">
          <div className="pointer-events-auto inline-flex items-center gap-2 sm:gap-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/30 px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-lg w-fit">
            <img
              src="/images/logos/shreemeet-logo.png"
              alt="Shreemeet Enterprises"
              className="h-7 sm:h-9 w-auto object-contain rounded-sm"
            />
            <span className="h-5 w-px bg-white/35" aria-hidden="true" />
            <img
              src="/images/logos/mahimeet-logo.png"
              alt="Mahi Meet NX"
              className="h-7 sm:h-9 w-auto object-contain rounded-sm"
            />
          </div>

          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="font-mono text-[11px] sm:text-xs tabular-nums tracking-widest text-white rounded-xl bg-black/45 backdrop-blur-md border border-white/30 px-2.5 py-1.5">
              {percent}%
            </span>
            <button
              type="button"
              onClick={() => navigateToStorefront()}
              className="font-mono text-[11px] sm:text-xs tracking-[0.12em] uppercase rounded-xl bg-black/55 backdrop-blur-md border border-white/60 px-3 py-1.5 text-white hover:bg-white hover:text-black transition-colors cursor-pointer"
            >
              SKIP TO STOREFRONT →
            </button>
          </div>
        </header>

        {/* Clickable Material Hotspot Pins */}
        {visiblePins.map((pin) => (
          <button
            key={pin.id}
            type="button"
            onClick={() => setActivePin(pin)}
            style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
            className="absolute z-20 -translate-x-1/2 -translate-y-1/2 border border-white bg-black/85 text-white px-2.5 py-1.5 font-mono text-[10px] sm:text-[11px] tracking-wider uppercase hover:bg-white hover:text-black transition-colors cursor-pointer flex items-center gap-2"
          >
            <span className="inline-block w-1.5 h-1.5 bg-current" />
            <span>{pin.name}</span>
          </button>
        ))}

        {/* Active Material Specification Card */}
        {activePin && (
          <div
            role="dialog"
            aria-label={activePin.name}
            className="absolute right-4 sm:right-8 bottom-24 z-30 w-[calc(100vw-2rem)] max-w-sm border border-white bg-black p-5 text-white"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/25 pb-2.5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/70">
                  {activePin.categoryLabel}
                </p>
                <h3 className="font-sans text-sm sm:text-base font-semibold tracking-wide mt-0.5">
                  {activePin.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePin(null)}
                aria-label="Close material specification"
                className="border border-white/40 px-2 py-0.5 font-mono text-xs hover:bg-white hover:text-black transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="font-sans text-xs sm:text-sm text-white/85 mt-3 leading-relaxed">
              {activePin.spec}
            </p>
            <button
              type="button"
              onClick={() => navigateToStorefront(activePin.categorySlug)}
              className="mt-4 w-full border border-white bg-white text-black py-2.5 font-mono text-xs font-semibold tracking-[0.16em] uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              EXPLORE IN STOREFRONT →
            </button>
          </div>
        )}

        {/* Bottom-Left Chapter Captions */}
        <div className="pointer-events-none absolute left-4 sm:left-8 bottom-6 z-20 max-w-md border border-white/30 bg-black/70 px-4 py-3">
          <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-white/75">
            {activeChapter.label}
          </p>
          <p className="font-sans text-sm sm:text-base font-medium tracking-[0.08em] uppercase text-white mt-1">
            {activeChapter.title}
          </p>
        </div>

        {/* Scroll Prompt before 15% */}
        {progress < 0.12 && (
          <div className="pointer-events-none absolute right-4 sm:right-8 bottom-6 z-20 border border-white/30 bg-black/70 px-3 py-2 font-mono text-[10px] tracking-[0.2em] uppercase text-white/85">
            SCROLL TO WALK THROUGH ↓
          </div>
        )}

        {/* End-of-Scroll "Go to Storefront" Reveal (94% - 100%) */}
        <div
          className={`absolute inset-0 z-30 flex items-center justify-center bg-black/60 px-4 transition-all duration-500 ${
            showEndCta
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 translate-y-6 pointer-events-none"
          }`}
        >
          <div className="max-w-lg w-full border border-white bg-black/95 p-6 sm:p-8 text-center">
            <p className="font-mono text-[11px] sm:text-xs tracking-[0.2em] uppercase text-white/80">
              WALKTHROUGH COMPLETE • EXPLORE OUR CATALOG &amp; SHOWROOMS
            </p>
            <button
              type="button"
              onClick={() => navigateToStorefront()}
              className="mt-6 w-full sm:w-auto border border-white bg-white text-black px-8 py-3.5 font-mono text-xs sm:text-sm font-semibold tracking-[0.18em] uppercase hover:bg-black hover:text-white transition-colors cursor-pointer"
            >
              GO TO STOREFRONT →
            </button>
          </div>
        </div>

        {/* 450ms Architectural Transition Curtain */}
        <div
          ref={curtainRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 bg-black opacity-0"
        />
      </div>
    </div>
  );
}

export default WalkthroughLanding;
