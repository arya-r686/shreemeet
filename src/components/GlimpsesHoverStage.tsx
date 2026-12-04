"use client";

import React, { useEffect, useRef, useState } from "react";

interface GlimpseSlide {
  src: string;
  label: string;
}

const GLIMPSE_SLIDES: GlimpseSlide[] = [
  {
    src: "/images/products/15-wekarigar-facade-grid-9x13.jpg",
    label: "Wekarigar Facade Grid",
  },
  {
    src: "/images/products/17-shiva-medallion-room-suite.jpg",
    label: "Shiva Medallion Suite",
  },
  {
    src: "/images/products/16-royal-darbar-charcoal-gold.jpg",
    label: "Royal Darbar Gold",
  },
  {
    src: "/images/products/10-bal-krishna-gold-obsidian.jpg",
    label: "Bal Krishna Obsidian",
  },
  {
    src: "/images/products/11-radha-krishna-stone-mural.jpg",
    label: "Radha Krishna Mural",
  },
  {
    src: "/images/products/18-wekarigar-lobby-installation.jpg",
    label: "Lobby Installation",
  },
  {
    src: "/images/products/23-indus-seals-framed-plaque.jpg",
    label: "Indus Seals Plaque",
  },
  {
    src: "/images/products/25-tribal-grace-trio-obsidian.jpg",
    label: "Tribal Grace Trio",
  },
];

function getCylinderMetrics(containerWidth: number) {
  if (containerWidth < 460) {
    return { cardW: 120, cardH: 172, radius: 155 };
  }
  if (containerWidth < 640) {
    return { cardW: 148, cardH: 212, radius: 192 };
  }
  return { cardW: 188, cardH: 268, radius: 245 };
}

export function GlimpsesHoverStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const angleRef = useRef<number>(0);
  const velocityRef = useRef<number>(0.18);
  const isHoveredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragLastXRef = useRef<number>(0);
  const targetAngleRef = useRef<number | null>(null);

  const [metrics, setMetrics] = useState({ cardW: 188, cardH: 268, radius: 245 });
  const [frontIndex, setFrontIndex] = useState<number>(0);
  const [isGrabbing, setIsGrabbing] = useState<boolean>(false);

  const count = GLIMPSE_SLIDES.length;
  const stepDeg = 360 / count;

  useEffect(() => {
    const updateSize = () => {
      if (!stageRef.current) return;
      const width = stageRef.current.clientWidth;
      setMetrics(getCylinderMetrics(width));
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    if (stageRef.current) {
      observer.observe(stageRef.current);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let lastTime = performance.now();
    let currentFront = -1;

    const renderFrame = (now: number) => {
      const dt = Math.min(48, now - lastTime);
      lastTime = now;

      if (!isDraggingRef.current) {
        if (targetAngleRef.current !== null) {
          const diff = targetAngleRef.current - angleRef.current;
          if (Math.abs(diff) < 0.15) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          } else {
            angleRef.current += diff * 0.12;
          }
        } else if (!prefersReducedMotion) {
          const baseSpeed = isHoveredRef.current ? 0.045 : 0.18;
          velocityRef.current += (baseSpeed - velocityRef.current) * 0.06;
          angleRef.current += velocityRef.current * (dt / 16.67);
        }
      }

      let bestIdx = 0;
      let bestCos = -Infinity;

      for (let i = 0; i < count; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const thetaDeg = i * stepDeg + angleRef.current;
        const thetaRad = (thetaDeg * Math.PI) / 180;
        const cosVal = Math.cos(thetaRad);

        if (cosVal > bestCos) {
          bestCos = cosVal;
          bestIdx = i;
        }

        // Depth-based scale, opacity, and subtle blur for back faces
        const depthNorm = (cosVal + 1) / 2; // 0 (back) -> 1 (front)
        const opacity = 0.24 + depthNorm * 0.76;
        const scale = 0.82 + depthNorm * 0.18;
        const blurPx = depthNorm < 0.45 ? (0.45 - depthNorm) * 2.4 : 0;

        el.style.transform = `translate(-50%, -50%) rotateY(${thetaDeg.toFixed(2)}deg) translateZ(${metrics.radius}px) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blurPx > 0.1 ? `blur(${blurPx.toFixed(2)}px)` : "none";
        el.style.zIndex = String(Math.round(depthNorm * 100));
      }

      if (bestIdx !== currentFront) {
        currentFront = bestIdx;
        setFrontIndex(bestIdx);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [count, metrics.radius, stepDeg]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    targetAngleRef.current = null;
    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    setIsGrabbing(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragLastXRef.current;
    dragLastXRef.current = e.clientX;
    angleRef.current += dx * 0.35;
    velocityRef.current = dx * 0.35;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsGrabbing(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }
  };

  const bringSlideToFront = (index: number) => {
    const desired = -index * stepDeg;
    const current = angleRef.current;
    const delta = ((((desired - current) % 360) + 540) % 360) - 180;
    targetAngleRef.current = current + delta;
  };

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
        isDraggingRef.current = false;
        setIsGrabbing(false);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      aria-label="3D Studio Glimpses Cylinder — drag or hover to inspect architectural surfaces"
      className={`relative h-[280px] sm:h-[360px] lg:h-[420px] rounded-lg bg-surface-dark border border-champagne-gold overflow-hidden shadow-2xl select-none flex items-center justify-center touch-pan-y ${
        isGrabbing ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      {/* Subtle ambient architectural radial glow strictly inside the box */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(201, 169, 110, 0.16) 0%, rgba(15, 22, 34, 0.45) 56%, rgba(8, 12, 20, 0.92) 100%)",
        }}
      />

      {/* 3D Cylinder Stage */}
      <div className="cylinder-stage relative w-full h-full flex items-center justify-center">
        <div
          className="cylinder-rotor"
          style={{ transform: "rotateX(-5deg)" }}
        >
          {GLIMPSE_SLIDES.map((slide, idx) => {
            const isFront = idx === frontIndex;
            return (
              <div
                key={slide.src}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                onClick={(e) => {
                  if (Math.abs(e.clientX - dragStartXRef.current) < 6) {
                    bringSlideToFront(idx);
                  }
                }}
                style={{
                  width: `${metrics.cardW}px`,
                  height: `${metrics.cardH}px`,
                }}
                className={`cylinder-item rounded-md overflow-hidden border border-champagne-gold/35 bg-deep-navy shadow-xl ${
                  isFront ? "is-front-highlight" : ""
                }`}
              >
                <img
                  src={slide.src}
                  alt={slide.label}
                  draggable={false}
                  loading="eager"
                  className="w-full h-full object-cover pointer-events-none"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-2 py-1.5">
                  <p className="text-[10px] sm:text-[11px] font-medium tracking-wide text-champagne-gold truncate">
                    {slide.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimal in-frame label */}
      <div className="pointer-events-none absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[10px] sm:text-[11px] tracking-widest uppercase text-champagne-gold/75">
        <span>Studio Glimpses</span>
        <span>Drag or click to focus</span>
      </div>
    </div>
  );
}

export default GlimpsesHoverStage;
