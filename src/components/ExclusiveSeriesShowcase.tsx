"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export interface ExclusiveSeriesItem {
  id: "stone-carved" | "handcrafted-inlay" | "chiseled-monolith";
  shortTitle: string;
  headlineLine1: string;
  headlineLine2: string;
  subtitle: string;
  description: string;
  image: string;
  bgInner: string;
  bgMid: string;
  bgOuter: string;
  accentHex: string;
  fragmentColors: string[];
}

const SERIES_LIST: ExclusiveSeriesItem[] = [
  {
    id: "stone-carved",
    shortTitle: "Obsidian Statue",
    headlineLine1: "Obsidian Statue",
    headlineLine2: "Artisan Series",
    subtitle: "LIMITED ARCHITECTURAL EDITION",
    description:
      "Hand-carved matte obsidian charcoal figurative statues and sculptural monoliths finished over warm terracotta plinths.",
    image: "/images/products/21-solitude-front-obsidian.jpg",
    bgInner: "#3a3228",
    bgMid: "#1c1814",
    bgOuter: "#090807",
    accentHex: "#E5DEC9",
    fragmentColors: ["#5A4E3C", "#2C261F", "#C9A96E", "#4A4136", "#8C7858", "#1E1A16"],
  },
  {
    id: "handcrafted-inlay",
    shortTitle: "Stone Carved",
    headlineLine1: "Stone Carved",
    headlineLine2: "Relief Series",
    subtitle: "ROYAL DARBAR & HERITAGE STONE",
    description:
      "Deeply carved heritage stone relief murals accented with antique metallic gold leaf for signature feature walls and lobbies.",
    image: "/images/products/16-royal-darbar-charcoal-gold.jpg",
    bgInner: "#24323d",
    bgMid: "#121920",
    bgOuter: "#07090c",
    accentHex: "#D6E0E8",
    fragmentColors: ["#334654", "#1B252E", "#D6C4A1", "#4C5E6B", "#8FA2B2", "#141A20"],
  },
  {
    id: "chiseled-monolith",
    shortTitle: "Wekarigar Craft",
    headlineLine1: "Wekarigar",
    headlineLine2: "Facade & Art",
    subtitle: "HANDCRAFTED ARCHITECTURAL GRIDS",
    description:
      "Modular hand-sculpted Wekarigar terracotta and stone relief grids engineered for monumental architectural facades and interiors.",
    image: "/images/products/15-wekarigar-facade-grid-9x13.jpg",
    bgInner: "#463a2a",
    bgMid: "#231d15",
    bgOuter: "#0b0906",
    accentHex: "#EDE2CE",
    fragmentColors: ["#6B5840", "#382E22", "#B89364", "#846E52", "#4E4130", "#221C15"],
  },
];

const BG_FRAGMENTS = [
  { top: "14%", left: "22%", size: 42, speed: 0.00055, ampX: 16, ampY: 22 },
  { top: "68%", left: "18%", size: 36, speed: 0.0007, ampX: -14, ampY: 18 },
  { top: "24%", left: "76%", size: 44, speed: 0.0006, ampX: 18, ampY: -20 },
];

const FG_FRAGMENTS = [
  { top: "16%", left: "34%", size: 28, speed: 0.0008, ampX: 14, ampY: 18 },
  { top: "30%", left: "66%", size: 32, speed: 0.0009, ampX: -18, ampY: 14 },
  { top: "58%", left: "28%", size: 24, speed: 0.00075, ampX: 12, ampY: -16 },
  { top: "74%", left: "62%", size: 34, speed: 0.00085, ampX: -16, ampY: -14 },
  { top: "45%", left: "74%", size: 22, speed: 0.001, ampX: 10, ampY: 20 },
  { top: "80%", left: "38%", size: 26, speed: 0.00065, ampX: -12, ampY: 15 },
];

interface ExclusiveSeriesShowcaseProps {
  onRequestCatalog?: (series: ExclusiveSeriesItem) => void;
}

export function ExclusiveSeriesShowcase({
  onRequestCatalog,
}: ExclusiveSeriesShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const motesContainerRef = useRef<HTMLDivElement | null>(null);
  const reliefRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bgFragRefs = useRef<(HTMLDivElement | null)[]>([]);
  const fgFragRefs = useRef<(HTMLDivElement | null)[]>([]);
  const centerWrapRef = useRef<HTMLDivElement | null>(null);
  const centerCardRef = useRef<HTMLDivElement | null>(null);
  const specularRef = useRef<HTMLDivElement | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [inquirySeries, setInquirySeries] =
    useState<ExclusiveSeriesItem | null>(null);
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [inquirySentRef, setInquirySentRef] = useState<string | null>(null);
  const [inquiryError, setInquiryError] = useState("");

  const activeSeries = SERIES_LIST[activeIndex];

  // Track viewport visibility so rAF + mote spawner pause when off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Ambient rising mineral motes (paused off-screen)
  useEffect(() => {
    if (!isInView) return;
    const container = motesContainerRef.current;
    if (!container) return;

    const timer = window.setInterval(() => {
      if (container.childElementCount > 24) return;
      const mote = document.createElement("span");
      const size = 2 + Math.random() * 4;
      const left = Math.random() * 100;
      const duration = 4500 + Math.random() * 5500;
      mote.style.position = "absolute";
      mote.style.left = `${left}%`;
      mote.style.bottom = "-12px";
      mote.style.width = `${size}px`;
      mote.style.height = `${size}px`;
      mote.style.backgroundColor =
        Math.random() > 0.5
          ? "rgba(229, 222, 201, 0.45)"
          : "rgba(255, 255, 255, 0.25)";
      mote.style.pointerEvents = "none";
      container.appendChild(mote);

      const anim = mote.animate(
        [
          { transform: "translate(0px, 0px) rotate(0deg)", opacity: 0 },
          { opacity: 0.7, offset: 0.15 },
          {
            transform: `translate(${(Math.random() - 0.5) * 60 + 15}px, -110vh) rotate(${180 + Math.random() * 180}deg)`,
            opacity: 0,
          },
        ],
        { duration, easing: "linear" },
      );
      anim.onfinish = () => mote.remove();
    }, 450);

    return () => window.clearInterval(timer);
  }, [isInView]);

  // Multi-layer parallax, 3D tilt & pointer force-field repulsion (paused off-screen)
  useEffect(() => {
    if (!isInView) return;
    const section = sectionRef.current;
    if (!section) return;

    const targetMouse = { x: 0, y: 0, clientX: -9999, clientY: -9999 };
    const currentMouse = { x: 0, y: 0 };
    const fgRepel = FG_FRAGMENTS.map(() => ({ x: 0, y: 0, rot: 0 }));
    const bgRepel = BG_FRAGMENTS.map(() => ({ x: 0, y: 0, rot: 0 }));

    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetMouse.x = Math.max(-1, Math.min(1, nx));
      targetMouse.y = Math.max(-1, Math.min(1, ny));
      targetMouse.clientX = e.clientX;
      targetMouse.clientY = e.clientY;
    };

    const onPointerLeave = () => {
      targetMouse.x = 0;
      targetMouse.y = 0;
      targetMouse.clientX = -9999;
      targetMouse.clientY = -9999;
    };

    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      const t = now - start;
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.05;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.05;

      // 1. Centerpiece 3D cursor tilt & idle float
      if (centerCardRef.current) {
        const floatY = Math.sin(t * 0.00105) * 14;
        const rotY = currentMouse.x * 12;
        const rotX = -currentMouse.y * 9;
        centerCardRef.current.style.transform = `perspective(1200px) translateY(${floatY.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
      }
      if (specularRef.current) {
        const sx = 50 + currentMouse.x * 32;
        const sy = 40 + currentMouse.y * 28;
        specularRef.current.style.background = `radial-gradient(circle at ${sx}% ${sy}%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.03) 45%, transparent 70%)`;
      }

      // 2. Far-background architectural relief silhouettes
      reliefRefs.current.forEach((el, idx) => {
        if (!el) return;
        const fy = Math.sin(t * 0.00045 + idx * 1.4) * 14;
        const px = currentMouse.x * -15;
        const py = currentMouse.y * -15 + fy;
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      });

      // Helper for fragment float + pointer repulsion
      const updateFragments = (
        refs: (HTMLDivElement | null)[],
        configs: typeof BG_FRAGMENTS,
        repels: { x: number; y: number; rot: number }[],
        parallaxFactor: number,
      ) => {
        refs.forEach((el, idx) => {
          if (!el) return;
          const cfg = configs[idx];
          const rep = repels[idx];
          const rect = el.getBoundingClientRect();
          const cx = rect.left + rect.width * 0.5;
          const cy = rect.top + rect.height * 0.5;
          const dx = cx - targetMouse.clientX;
          const dy = cy - targetMouse.clientY;
          const dist = Math.hypot(dx, dy);

          let goalX = 0;
          let goalY = 0;
          let speedMult = 1;

          if (dist < 380 && dist > 1) {
            const force = (380 - dist) / 380;
            goalX = (dx / dist) * force * 75;
            goalY = (dy / dist) * force * 75;
            speedMult = 1 + force * 5;
          }

          rep.x += (goalX - rep.x) * 0.1;
          rep.y += (goalY - rep.y) * 0.1;
          rep.rot += 0.25 * speedMult;

          const floatX = Math.sin(t * cfg.speed + idx * 1.7) * cfg.ampX;
          const floatY = Math.cos(t * cfg.speed * 0.9 + idx * 2.1) * cfg.ampY;
          const tx = floatX + currentMouse.x * parallaxFactor + rep.x;
          const ty = floatY + currentMouse.y * parallaxFactor + rep.y;

          el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${(rep.rot % 360).toFixed(1)}deg)`;
        });
      };

      updateFragments(bgFragRefs.current, BG_FRAGMENTS, bgRepel, -30);
      updateFragments(fgFragRefs.current, FG_FRAGMENTS, fgRepel, 60);

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [isInView]);

  const switchSeries = (nextIndex: number) => {
    if (isSwitching || nextIndex === activeIndex) return;
    const nextSeries = SERIES_LIST[nextIndex];
    if (!nextSeries) return;

    setIsSwitching(true);

    // 1. Background radial morph
    if (sectionRef.current) {
      gsap.to(sectionRef.current, {
        "--bg-inner": nextSeries.bgInner,
        "--bg-mid": nextSeries.bgMid,
        "--bg-outer": nextSeries.bgOuter,
        duration: 1.4,
        ease: "power2.inOut",
      } as gsap.TweenVars);
    }

    // 2. Fragments implode -> swap -> explode
    const allFrags = [
      ...bgFragRefs.current.filter(Boolean),
      ...fgFragRefs.current.filter(Boolean),
    ];
    gsap.to(allFrags, {
      scale: 0.1,
      opacity: 0,
      rotation: "+=45",
      duration: 0.45,
      ease: "power2.in",
      onComplete: () => {
        gsap.delayedCall(0.25, () => {
          gsap.to(allFrags, {
            scale: 1,
            opacity: 1,
            x: () => (Math.random() - 0.5) * 40,
            y: () => (Math.random() - 0.5) * 40,
            duration: 0.85,
            ease: "back.out(1.5)",
          });
        });
      },
    });

    // 3. Centerpiece 720deg spin & motion blur swap
    if (centerWrapRef.current) {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(centerWrapRef.current, { rotationY: 0 });
          setIsSwitching(false);
        },
      });
      tl.to(centerWrapRef.current, {
        rotationY: 360,
        scale: 0.92,
        filter: "blur(14px)",
        duration: 0.55,
        ease: "power2.in",
        onComplete: () => {
          setActiveIndex(nextIndex);
        },
      }).to(centerWrapRef.current, {
        rotationY: 720,
        scale: 1,
        filter: "blur(0px)",
        duration: 1.3,
        ease: "back.out(0.75)",
      });
    } else {
      setActiveIndex(nextIndex);
      setIsSwitching(false);
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquirySeries) return;
    setInquiryError("");
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: inquiryName.trim(),
          phone: inquiryPhone.trim(),
          projectType: "Architect / Interior Designer",
          notes: `Exclusive Series Catalog Request: ${inquirySeries.headlineLine1} ${inquirySeries.headlineLine2}`,
          items: [
            {
              name: `${inquirySeries.headlineLine1} ${inquirySeries.headlineLine2} — Catalog`,
              quantity: 1,
            },
          ],
        }),
      });
      const data = (await res.json()) as {
        quote?: { referenceCode: string };
        error?: string;
      };
      if (!res.ok || !data.quote) {
        setInquiryError(data.error ?? "Unable to submit catalog request.");
        return;
      }
      setInquirySentRef(data.quote.referenceCode);
      setInquiryName("");
      setInquiryPhone("");
    } catch {
      setInquiryError("Network error while submitting request.");
    }
  };

  return (
    <section
      ref={sectionRef}
      id="exclusive-series"
      aria-label="Stage 2: Exclusive Stone Carved & Handcrafted Series"
      style={
        {
          "--bg-inner": SERIES_LIST[0].bgInner,
          "--bg-mid": SERIES_LIST[0].bgMid,
          "--bg-outer": SERIES_LIST[0].bgOuter,
          background:
            "radial-gradient(circle at 50% 48%, var(--bg-inner) 0%, var(--bg-mid) 52%, var(--bg-outer) 100%)",
        } as React.CSSProperties
      }
      className="relative min-h-screen w-full overflow-hidden text-[#F5F2EB] flex items-center py-16 lg:py-0"
    >
      {/* Layer 0: Ambient Rising Mineral Motes */}
      <div
        ref={motesContainerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      />

      {/* Layer 1: Far-Background Architectural Relief Silhouettes */}
      <div
        aria-hidden="true"
        className="relief-bg-container pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        {[
          { top: "10%", left: "8%", w: 180, h: 240, op: 0.25 },
          { top: "58%", left: "6%", w: 140, h: 190, op: 0.3 },
          { top: "12%", left: "78%", w: 160, h: 220, op: 0.28 },
          { top: "62%", left: "82%", w: 150, h: 180, op: 0.35 },
        ].map((box, i) => (
          <div
            key={i}
            ref={(el) => {
              reliefRefs.current[i] = el;
            }}
            style={{
              top: box.top,
              left: box.left,
              width: `${box.w}px`,
              height: `${box.h}px`,
              opacity: box.op,
            }}
            className="absolute border border-white/15 bg-white/[0.02]"
          />
        ))}
      </div>

      {/* Layer 2: Background Stone Fragments (Out-of-focus depth) */}
      <div
        aria-hidden="true"
        className="fragments-bg-container pointer-events-none absolute inset-0 z-[2] overflow-hidden hidden sm:block"
      >
        {BG_FRAGMENTS.map((frag, idx) => (
          <div
            key={idx}
            ref={(el) => {
              bgFragRefs.current[idx] = el;
            }}
            style={{
              top: frag.top,
              left: frag.left,
              width: `${frag.size}px`,
              height: `${frag.size * 0.72}px`,
              backgroundColor: activeSeries.fragmentColors[idx % 6],
              clipPath: "polygon(15% 0%, 100% 18%, 82% 100%, 0% 78%)",
            }}
            className="absolute opacity-60 blur-[1.5px] border border-white/15"
          />
        ))}
      </div>

      {/* Layer 5: Foreground Stone & Brass Inlay Fragments (z-30, pointer-repelled) */}
      <div
        aria-hidden="true"
        className="fragments-fg-container pointer-events-none absolute inset-0 z-30 overflow-hidden hidden sm:block"
      >
        {FG_FRAGMENTS.map((frag, idx) => (
          <div
            key={idx}
            ref={(el) => {
              fgFragRefs.current[idx] = el;
            }}
            style={{
              top: frag.top,
              left: frag.left,
              width: `${frag.size}px`,
              height: `${frag.size * 0.8}px`,
              backgroundColor: activeSeries.fragmentColors[idx % 6],
              clipPath:
                idx % 2 === 0
                  ? "polygon(10% 0%, 92% 12%, 100% 88%, 20% 100%)"
                  : "polygon(0% 25%, 78% 0%, 100% 72%, 22% 100%)",
            }}
            className="absolute border border-white/25 shadow-xl"
          />
        ))}
      </div>

      {/* Main Three-Column Editorial Grid */}
      <div className="relative z-20 max-w-[1380px] mx-auto w-full px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
        {/* Left Column: Editorial Display & CTA */}
        <div className="exclusive-left lg:col-span-4 flex flex-col gap-5 z-20">
          <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[#E5DEC9]">
            {activeSeries.subtitle}
          </span>

          <h2
            style={{ fontSize: "clamp(2.75rem, 5.2vw, 5.25rem)", lineHeight: 0.92 }}
            className="font-headline font-semibold tracking-tight text-[#F5F2EB]"
          >
            <span className="block">{activeSeries.headlineLine1}</span>
            <span className="block text-[#E5DEC9]">
              {activeSeries.headlineLine2}
            </span>
          </h2>

          <p className="font-body text-sm sm:text-base text-[#F5F2EB]/80 max-w-[380px] leading-relaxed">
            {activeSeries.description}
          </p>

          <div className="mt-2 inline-flex items-center gap-3 border-t border-white/20 pt-4 max-w-[340px]">
            <div className="border border-[#E5DEC9]/60 px-2.5 py-1 font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5DEC9]">
              BESPOKE ATELIER
            </div>
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#F5F2EB]/70">
              HANDCRAFTED IN INDIA • CUSTOM SIZES
            </span>
          </div>
        </div>

        {/* Center Column: Interactive 3D Perspective Monolith */}
        <div className="exclusive-center lg:col-span-4 flex items-center justify-center z-10 py-4 lg:py-0">
          <div
            ref={centerWrapRef}
            style={{ transformStyle: "preserve-3d" }}
            className="relative flex items-center justify-center"
          >
            <div
              ref={centerCardRef}
              className="relative w-[260px] sm:w-[320px] lg:w-[360px] h-[46vh] sm:h-[54vh] lg:h-[68vh] max-h-[580px] border border-white/30 bg-black/50 shadow-2xl overflow-hidden"
            >
              <img
                src={activeSeries.image}
                alt={`${activeSeries.headlineLine1} ${activeSeries.headlineLine2}`}
                className="w-full h-full object-cover"
              />
              <div
                ref={specularRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 border-t border-white/20 bg-black/75 px-4 py-3 flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5DEC9]">
                  {activeSeries.shortTitle}
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/70">
                  0{activeIndex + 1} / 0{SERIES_LIST.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Series Switcher Cards */}
        <div className="exclusive-right lg:col-span-4 flex flex-col gap-5 z-20 lg:items-end">
          <div className="series-cards grid grid-cols-3 lg:grid-cols-1 gap-3 w-full max-w-[380px]">
            {SERIES_LIST.map((item, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchSeries(idx)}
                  disabled={isSwitching}
                  className={`group relative flex flex-col lg:flex-row items-center gap-3 p-2.5 sm:p-3 border text-left transition-colors cursor-pointer bg-black/45 backdrop-blur-md ${
                    isActive
                      ? "border-[#E5DEC9]"
                      : "border-white/20 hover:border-white/50"
                  }`}
                >
                  <div className="w-full lg:w-16 h-16 shrink-0 overflow-hidden border border-white/20 bg-black">
                    <img
                      src={item.image}
                      alt={item.shortTitle}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:-rotate-3 group-hover:scale-110"
                    />
                  </div>
                  <div className="min-w-0 w-full">
                    <p className="font-mono text-[9px] sm:text-[10px] tracking-[0.16em] uppercase text-[#E5DEC9]/80 truncate">
                      0{idx + 1} SERIES
                    </p>
                    <p className="font-sans text-xs sm:text-sm font-medium text-[#F5F2EB] truncate mt-0.5">
                      {item.shortTitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between w-full max-w-[380px]">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Previous series"
                disabled={isSwitching}
                onClick={() =>
                  switchSeries(
                    (activeIndex - 1 + SERIES_LIST.length) % SERIES_LIST.length,
                  )
                }
                className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center font-mono text-sm hover:bg-[#F5F2EB] hover:text-black transition-colors cursor-pointer"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next series"
                disabled={isSwitching}
                onClick={() =>
                  switchSeries((activeIndex + 1) % SERIES_LIST.length)
                }
                className="w-10 h-10 rounded-full border border-white/40 flex items-center justify-center font-mono text-sm hover:bg-[#F5F2EB] hover:text-black transition-colors cursor-pointer"
              >
                →
              </button>
            </div>

            <div className="side-title text-right">
              <p className="font-headline text-2xl sm:text-3xl leading-none text-[#F5F2EB]">
                Bespoke
              </p>
              <p className="font-headline text-2xl sm:text-3xl leading-none text-[#E5DEC9]">
                Craft
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Series Catalog Inquiry Modal */}
      {inquirySeries && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Request Exclusive Series Catalog"
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md border border-[#E5DEC9] bg-[#0B0B0B] p-6 text-[#F5F2EB]">
            <div className="flex items-start justify-between border-b border-white/20 pb-3">
              <div>
                <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#E5DEC9]">
                  EXCLUSIVE SERIES CATALOG
                </p>
                <h3 className="font-headline text-xl mt-1">
                  {inquirySeries.headlineLine1} {inquirySeries.headlineLine2}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInquirySeries(null)}
                aria-label="Close modal"
                className="border border-white/30 px-2.5 py-1 font-mono text-xs hover:bg-white hover:text-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            {inquirySentRef ? (
              <div className="py-5 flex flex-col gap-3">
                <p className="font-mono text-xs uppercase tracking-widest text-[#E5DEC9]">
                  Request Saved • {inquirySentRef}
                </p>
                <p className="font-body text-sm text-white/80">
                  Our architectural desk will share the bespoke specification
                  catalog and custom sizing options shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setInquirySeries(null)}
                  className="mt-2 border border-white bg-white text-black py-2.5 font-mono text-xs font-semibold uppercase tracking-widest cursor-pointer"
                >
                  CLOSE
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleInquirySubmit}
                className="mt-4 flex flex-col gap-3"
              >
                <input
                  type="text"
                  required
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  placeholder="Your Name / Studio *"
                  className="border border-white/25 bg-black px-3 py-2.5 font-body text-sm text-white"
                />
                <input
                  type="tel"
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  placeholder="Phone / WhatsApp Number (Optional)"
                  className="border border-white/25 bg-black px-3 py-2.5 font-body text-sm text-white"
                />
                {inquiryError && (
                  <p className="font-mono text-xs text-red-400">
                    {inquiryError}
                  </p>
                )}
                <button
                  type="submit"
                  className="mt-1 border border-[#E5DEC9] bg-[#F5F2EB] text-black py-3 font-mono text-xs font-semibold tracking-[0.16em] uppercase hover:bg-transparent hover:text-[#F5F2EB] transition-colors cursor-pointer"
                >
                  SUBMIT CATALOG REQUEST →
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
