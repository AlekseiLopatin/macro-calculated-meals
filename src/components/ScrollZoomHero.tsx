"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useI18n } from "@/i18n/LocaleProvider";

gsap.registerPlugin(ScrollTrigger);

// Angles are measured clockwise from the top (0deg), matching the
// conic-gradient's own angle system, so each label lines up with its
// ring sector: protein 0-90, carbs 90-180, fat 180-270, fiber 270-360.
const MACRO_META = [
  { id: "protein", value: "180g", angle: 45, color: "var(--color-protein)" },
  { id: "carbs", value: "220g", angle: 135, color: "var(--color-carbs)" },
  { id: "fat", value: "70g", angle: 225, color: "var(--color-fat)" },
  { id: "fiber", value: "35g", angle: 315, color: "var(--color-fiber)" },
];

const MICRO_META = [
  { id: "calcium", value: "1300mg", angle: 0 }, // top
  { id: "iron", value: "18mg", angle: 90 }, // right
  { id: "vitaminC", value: "90mg", angle: 180 }, // bottom
  { id: "vitaminD", value: "20mcg", angle: 270 }, // left
];

const RING_MAX_SCALE = 1.6;
const RING_LABEL_GAP = 40; // clearance between ring edge and macro labels
const MACRO_MICRO_GAP = 55; // clearance between macro and micro labels
const LABEL_EDGE_MARGIN = 55; // clearance between labels and viewport edge

export default function ScrollZoomHero() {
  const { t } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const macroRefs = useRef<(HTMLDivElement | null)[]>([]);
  const microRefs = useRef<(HTMLDivElement | null)[]>([]);
  const kcalRef = useRef<HTMLSpanElement>(null);

  const macros = MACRO_META.map((m, i) => ({
    ...m,
    label: [t.macros.protein, t.macros.carbs, t.macros.fat, t.macros.fiber][i],
  }));
  const micros = MICRO_META.map((m, i) => ({
    ...m,
    label: [t.micros.calcium, t.micros.iron, t.micros.vitaminC, t.micros.vitaminD][i],
  }));

  useEffect(() => {
    // The ring isn't vertically centered in the viewport — the headline sits
    // above it, pushing its true center down — so we measure its actual
    // rendered position rather than assuming symmetric half-viewport space.
    // This also means available space differs per direction (e.g. less room
    // below the ring than above), so each label's max radius is computed
    // from the specific direction it flies toward, not a single shared value.
    const wheelRect = wheelRef.current?.getBoundingClientRect();
    const ringBaseRadius = (wheelRect?.width ?? 256) / 2;
    const centerX = (wheelRect?.left ?? window.innerWidth / 2) + ringBaseRadius;
    const centerY = (wheelRect?.top ?? window.innerHeight / 2) + ringBaseRadius;

    const spaceTop = centerY;
    const spaceBottom = window.innerHeight - centerY;
    const spaceLeft = centerX;
    const spaceRight = window.innerWidth - centerX;

    const maxRadiusForAngle = (angleDeg: number) => {
      const rad = (angleDeg * Math.PI) / 180;
      const dx = Math.sin(rad);
      const dy = -Math.cos(rad);
      const rx =
        Math.abs(dx) > 0.001 ? ((dx > 0 ? spaceRight : spaceLeft) - LABEL_EDGE_MARGIN) / Math.abs(dx) : Infinity;
      const ry =
        Math.abs(dy) > 0.001 ? ((dy > 0 ? spaceBottom : spaceTop) - LABEL_EDGE_MARGIN) / Math.abs(dy) : Infinity;
      return Math.max(50, Math.min(rx, ry));
    };

    const microRadius = Math.min(...MICRO_META.map((m) => maxRadiusForAngle(m.angle)));
    const macroRadius = Math.max(
      ringBaseRadius + 20,
      Math.min(microRadius - MACRO_MICRO_GAP, ...MACRO_META.map((m) => maxRadiusForAngle(m.angle)))
    );
    const ringMaxRadius = Math.min(
      ringBaseRadius * RING_MAX_SCALE,
      Math.max(ringBaseRadius * 1.05, macroRadius - RING_LABEL_GAP)
    );
    const ringScale = ringMaxRadius / ringBaseRadius;

    const toXY = (angleDeg: number, radius: number) => {
      const rad = (angleDeg * Math.PI) / 180;
      return { x: Math.sin(rad) * radius, y: -Math.cos(rad) * radius };
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) {
      gsap.set(wheelRef.current, { scale: ringScale });
      macroRefs.current.forEach((el, i) => {
        gsap.set(el, { opacity: 1, ...toXY(MACRO_META[i].angle, macroRadius) });
      });
      microRefs.current.forEach((el, i) => {
        gsap.set(el, { opacity: 1, ...toXY(MICRO_META[i].angle, microRadius) });
      });
      if (kcalRef.current) kcalRef.current.textContent = "2000";
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=150%",
          scrub: 1,
          pin: true,
        },
      });

      const kcalCounter = { value: 0 };

      tl.to(headlineRef.current, { opacity: 0, y: -60, scale: 0.9, ease: "power1.in" }, 0)
        // Scale only — no rotation, so the ring's color sectors never drift
        // out from under the (non-rotating) macro labels docked to them.
        .to(wheelRef.current, { scale: ringScale, ease: "power1.inOut" }, 0)
        .to(
          kcalCounter,
          {
            value: 2000,
            ease: "power1.inOut",
            onUpdate: () => {
              if (kcalRef.current) kcalRef.current.textContent = String(Math.round(kcalCounter.value));
            },
          },
          0
        )
        .to(
          macroRefs.current,
          {
            opacity: 1,
            x: (i) => toXY(MACRO_META[i].angle, macroRadius).x,
            y: (i) => toXY(MACRO_META[i].angle, macroRadius).y,
            stagger: 0.05,
            ease: "power2.out",
          },
          0.1
        )
        .to(
          microRefs.current,
          {
            opacity: 1,
            x: (i) => toXY(MICRO_META[i].angle, microRadius).x,
            y: (i) => toXY(MICRO_META[i].angle, microRadius).y,
            stagger: 0.05,
            ease: "power2.out",
          },
          0.3
        );
    }, sectionRef);

    return () => ctx.revert();
  }, [t]);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[var(--color-bg-deep)] text-white"
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div ref={headlineRef} className="z-10 mb-16 text-center px-6">
          <p className="mb-3 text-sm font-semibold tracking-[0.3em] text-[var(--color-accent)] uppercase">
            {t.hero.eyebrow}
          </p>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight max-w-3xl">
            {t.hero.headline}
          </h1>
          <p className="mt-4 text-white/60 max-w-xl mx-auto">{t.hero.subhead}</p>
        </div>

        <div className="relative flex items-center justify-center">
          <div
            ref={wheelRef}
            className="relative h-48 w-48 sm:h-64 sm:w-64 rounded-full"
            style={{
              background:
                "conic-gradient(var(--color-protein) 0deg 90deg, var(--color-carbs) 90deg 180deg, var(--color-fat) 180deg 270deg, var(--color-fiber) 270deg 360deg)",
              boxShadow: "0 0 80px rgba(0,0,0,0.35)",
            }}
          >
            <div className="absolute inset-4 rounded-full overflow-hidden flex items-center justify-center flex-col">
              <Image
                src="/images/meals/grilled-chicken-bowl.jpg"
                alt=""
                fill
                sizes="256px"
                priority
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/55" />
              <div className="relative z-10 flex flex-col items-center">
                <span ref={kcalRef} className="text-2xl font-bold" dir="ltr">
                  0
                </span>
                <span className="text-xs text-white/70 tracking-wide">{t.hero.kcalPerDay}</span>
              </div>
            </div>
          </div>

          {macros.map((m, i) => (
            <div
              key={m.id}
              ref={(el) => {
                macroRefs.current[i] = el;
              }}
              className="pointer-events-none absolute flex flex-col items-center opacity-0"
            >
              <span
                className="h-3 w-3 rounded-full mb-1"
                style={{ background: m.color }}
              />
              <span className="text-sm font-semibold whitespace-nowrap">{m.label}</span>
              <span className="text-xs text-white/60" dir="ltr">
                {m.value}
              </span>
            </div>
          ))}

          {micros.map((m, i) => (
            <div
              key={m.id}
              ref={(el) => {
                microRefs.current[i] = el;
              }}
              className="pointer-events-none absolute flex flex-col items-center opacity-0"
            >
              <span className="text-xs font-semibold whitespace-nowrap text-[var(--color-accent)]">
                {m.label}
              </span>
              <span className="text-[10px] text-white/50" dir="ltr">
                {m.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
