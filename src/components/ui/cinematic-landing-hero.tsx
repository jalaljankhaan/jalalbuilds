"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";
import { HeroWhatsAppContactForm } from "./hero-whatsapp-contact-form";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const INJECTED_STYLES = `
  .gsap-reveal { visibility: hidden; }

  /* Environment Overlays */
  .film-grain {
      position: absolute; inset: 0; width: 100%; height: 100%;
      pointer-events: none; z-index: 50; opacity: 0.05; mix-blend-mode: overlay;
      background: url('data:image/svg+xml;utf8,<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><filter id="noiseFilter"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/></filter><rect width="100%" height="100%" filter="url(%23noiseFilter)"/></svg>');
  }

  .bg-grid-theme {
      background-size: 60px 60px;
      background-image: 
          linear-gradient(to right, color-mix(in srgb, var(--color-foreground) 5%, transparent) 1px, transparent 1px),
          linear-gradient(to bottom, color-mix(in srgb, var(--color-foreground) 5%, transparent) 1px, transparent 1px);
      mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
      -webkit-mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
  }

  /* -------------------------------------------------------------------
     PHYSICAL SKEUOMORPHIC MATERIALS (Restored 3D Depth)
  ---------------------------------------------------------------------- */
  
  /* OUTSIDE THE CARD: Theme-aware text (Shadow in Light Mode, Glow in Dark Mode) */
  .text-3d-matte {
      color: var(--color-foreground);
      text-shadow: 
          0 10px 30px color-mix(in srgb, var(--color-foreground) 20%, transparent), 
          0 2px 4px color-mix(in srgb, var(--color-foreground) 10%, transparent);
  }

  .text-silver-matte {
      background: linear-gradient(180deg, var(--color-foreground) 0%, color-mix(in srgb, var(--color-foreground) 40%, transparent) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      transform: translateZ(0); /* Hardware acceleration to prevent WebKit clipping bug */
      filter: 
          drop-shadow(0px 10px 20px color-mix(in srgb, var(--color-foreground) 15%, transparent)) 
          drop-shadow(0px 2px 4px color-mix(in srgb, var(--color-foreground) 10%, transparent));
  }

  /* INSIDE THE CARD: Hardcoded Silver/White for the dark background, deep rich shadows */
  .text-card-silver-matte {
      background: linear-gradient(180deg, #FFFFFF 0%, #A1A1AA 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      transform: translateZ(0);
      filter: 
          drop-shadow(0px 12px 24px rgba(0,0,0,0.8)) 
          drop-shadow(0px 4px 8px rgba(0,0,0,0.6));
  }

  /* Deep Physical Card with Dynamic Mouse Lighting */
  .premium-depth-card {
      background: linear-gradient(145deg, #162C6D 0%, #0A101D 100%);
      box-shadow: 
          0 40px 100px -20px rgba(0, 0, 0, 0.9),
          0 20px 40px -20px rgba(0, 0, 0, 0.8),
          inset 0 1px 2px rgba(255, 255, 255, 0.2),
          inset 0 -2px 4px rgba(0, 0, 0, 0.8);
      border: 1px solid rgba(255, 255, 255, 0.04);
      position: relative;
  }

  .card-sheen {
      position: absolute; inset: 0; border-radius: inherit; pointer-events: none; z-index: 50;
      background: radial-gradient(800px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(255,255,255,0.06) 0%, transparent 40%);
      mix-blend-mode: screen; transition: opacity 0.3s ease;
  }

  /* Realistic iPhone Mockup Hardware */
  .iphone-bezel {
      background-color: #111;
      box-shadow: 
          inset 0 0 0 2px #52525B, 
          inset 0 0 0 7px #000, 
          0 40px 80px -15px rgba(0,0,0,0.9),
          0 15px 25px -5px rgba(0,0,0,0.7);
      transform-style: preserve-3d;
  }

  /* Laptop (Website) Mockup */
  .laptop-chassis {
      background: linear-gradient(180deg, #2a2a2e 0%, #141416 100%);
      box-shadow:
          0 30px 60px -20px rgba(0,0,0,0.85),
          0 12px 24px -8px rgba(0,0,0,0.7),
          inset 0 1px 1px rgba(255,255,255,0.12);
      border: 1px solid rgba(255,255,255,0.06);
      transform-style: preserve-3d;
  }
  .laptop-lid {
      background: #0c0c0e;
      box-shadow: inset 0 0 0 2px #3f3f46, inset 0 0 0 5px #000;
  }
  .laptop-base {
      background: linear-gradient(180deg, #3f3f46 0%, #18181b 55%, #0a0a0b 100%);
      box-shadow:
          0 8px 20px rgba(0,0,0,0.6),
          inset 0 1px 0 rgba(255,255,255,0.15);
  }
  .laptop-trackpad {
      background: linear-gradient(180deg, #27272a 0%, #1c1c1f 100%);
      box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06);
  }

  /* Tablet Mockup */
  .tablet-bezel {
      background-color: #111;
      box-shadow:
          inset 0 0 0 2px #52525B,
          inset 0 0 0 6px #000,
          0 28px 55px -12px rgba(0,0,0,0.85),
          0 12px 22px -6px rgba(0,0,0,0.65);
      transform-style: preserve-3d;
  }

  .hardware-btn {
      background: linear-gradient(90deg, #404040 0%, #171717 100%);
      box-shadow: 
          -2px 0 5px rgba(0,0,0,0.8),
          inset -1px 0 1px rgba(255,255,255,0.15),
          inset 1px 0 2px rgba(0,0,0,0.8);
      border-left: 1px solid rgba(255,255,255,0.05);
  }
  
  .screen-glare {
      background: linear-gradient(110deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 45%);
  }

  .widget-depth {
      background: linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%);
      box-shadow: 
          0 10px 20px rgba(0,0,0,0.3),
          inset 0 1px 1px rgba(255,255,255,0.05),
          inset 0 -1px 1px rgba(0,0,0,0.5);
      border: 1px solid rgba(255,255,255,0.03);
  }

  .floating-ui-badge {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.01) 100%);
      backdrop-filter: blur(24px); 
      -webkit-backdrop-filter: blur(24px);
      box-shadow: 
          0 0 0 1px rgba(255, 255, 255, 0.1),
          0 25px 50px -12px rgba(0, 0, 0, 0.8),
          inset 0 1px 1px rgba(255,255,255,0.2),
          inset 0 -1px 1px rgba(0,0,0,0.5);
  }

  /* Physical Tactile Buttons */
  .btn-modern-light, .btn-modern-dark {
      transition: all 0.4s cubic-bezier(0.25, 1, 0.5, 1);
  }
  .btn-modern-light {
      background: linear-gradient(180deg, #FFFFFF 0%, #F1F5F9 100%);
      color: #0F172A;
      box-shadow: 0 0 0 1px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.1), 0 12px 24px -4px rgba(0,0,0,0.3), inset 0 1px 1px rgba(255,255,255,1), inset 0 -3px 6px rgba(0,0,0,0.06);
  }
  .btn-modern-light:hover {
      transform: translateY(-3px);
      box-shadow: 0 0 0 1px rgba(0,0,0,0.05), 0 6px 12px -2px rgba(0,0,0,0.15), 0 20px 32px -6px rgba(0,0,0,0.4), inset 0 1px 1px rgba(255,255,255,1), inset 0 -3px 6px rgba(0,0,0,0.06);
  }
  .btn-modern-light:active {
      transform: translateY(1px);
      background: linear-gradient(180deg, #F1F5F9 0%, #E2E8F0 100%);
      box-shadow: 0 0 0 1px rgba(0,0,0,0.1), 0 1px 2px rgba(0,0,0,0.1), inset 0 3px 6px rgba(0,0,0,0.1), inset 0 0 0 1px rgba(0,0,0,0.02);
  }
  .btn-modern-dark {
      background: linear-gradient(180deg, #27272A 0%, #18181B 100%);
      color: #FFFFFF;
      box-shadow: 0 0 0 1px rgba(255,255,255,0.1), 0 2px 4px rgba(0,0,0,0.6), 0 12px 24px -4px rgba(0,0,0,0.9), inset 0 1px 1px rgba(255,255,255,0.15), inset 0 -3px 6px rgba(0,0,0,0.8);
  }
  .btn-modern-dark:hover {
      transform: translateY(-3px);
      background: linear-gradient(180deg, #3F3F46 0%, #27272A 100%);
      box-shadow: 0 0 0 1px rgba(255,255,255,0.15), 0 6px 12px -2px rgba(0,0,0,0.7), 0 20px 32px -6px rgba(0,0,0,1), inset 0 1px 1px rgba(255,255,255,0.2), inset 0 -3px 6px rgba(0,0,0,0.8);
  }
  .btn-modern-dark:active {
      transform: translateY(1px);
      background: #18181B;
      box-shadow: 0 0 0 1px rgba(255,255,255,0.05), inset 0 3px 8px rgba(0,0,0,0.9), inset 0 0 0 1px rgba(0,0,0,0.5);
  }

  .progress-ring {
      transform: rotate(-90deg);
      transform-origin: center;
      stroke-dasharray: 327;
      stroke-dashoffset: 327;
      stroke-linecap: round;
  }

  .transform-style-3d {
      transform-style: preserve-3d;
  }
`;

export interface CinematicHeroProps extends React.HTMLAttributes<HTMLDivElement> {
  brandName?: string;
  tagline1?: string;
  tagline2?: string;
  cardHeading?: string;
  cardDescription?: React.ReactNode;
  metricValue?: number;
  metricLabel?: string;
  ctaHeading?: string;
  ctaDescription?: string;
}

export function CinematicHero({
  brandName = "Sobers",
  tagline1 = "Track the journey,",
  tagline2 = "not just the days.",
  cardHeading = "Accountability, redefined.",
  cardDescription = (
    <>
      <span className="text-white font-semibold">Sobers</span> empowers sponsors and
      sponsees in 12-step recovery programs with structured accountability, precise
      sobriety tracking, and beautiful visual timelines.
    </>
  ),
  metricValue = 365,
  metricLabel = "Days Sober",
  ctaHeading = "Start your recovery.",
  ctaDescription = "Join thousands of others in the 12-step program and take control of your timeline today.",
  className,
  ...props
}: CinematicHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mainCardRef = useRef<HTMLDivElement>(null);
  const mockupRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(0);

  // 1. High-Performance Mouse Interaction Logic (Using requestAnimationFrame)
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (window.scrollY > window.innerHeight * 2) return;

      cancelAnimationFrame(requestRef.current);

      requestRef.current = requestAnimationFrame(() => {
        if (mainCardRef.current && mockupRef.current) {
          const rect = mainCardRef.current.getBoundingClientRect();
          const mouseX = e.clientX - rect.left;
          const mouseY = e.clientY - rect.top;

          mainCardRef.current.style.setProperty("--mouse-x", `${mouseX}px`);
          mainCardRef.current.style.setProperty("--mouse-y", `${mouseY}px`);

          const xVal = (e.clientX / window.innerWidth - 0.5) * 2;
          const yVal = (e.clientY / window.innerHeight - 0.5) * 2;

          gsap.to(mockupRef.current, {
            rotationY: xVal * 12,
            rotationX: -yVal * 12,
            ease: "power3.out",
            duration: 1.2,
          });
        }
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(requestRef.current);
    };
  }, []);

  // 2. Complex Cinematic Scroll Timeline
  useEffect(() => {
    const isMobile = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      gsap.set(".text-track", {
        autoAlpha: 0,
        y: 60,
        scale: 0.85,
        filter: "blur(20px)",
        rotationX: -20,
      });
      gsap.set(".text-days", {
        autoAlpha: 1,
        clipPath: "inset(0 100% 0 0)",
      });
      gsap.set(".main-card", {
        y: window.innerHeight + 200,
        autoAlpha: 1,
      });
      gsap.set(
        [
          ".card-left-text",
          ".card-right-text",
          ".mockup-scroll-wrapper",
          ".floating-badge",
          ".phone-widget",
          ".device-laptop",
          ".device-tablet",
          ".device-phone",
        ],
        { autoAlpha: 0 },
      );
      gsap.set(".cta-wrapper", {
        autoAlpha: 0,
        scale: 0.8,
        filter: "blur(30px)",
      });

      const introTl = gsap.timeline({ delay: 0.3 });
      introTl
        .to(".text-track", {
          duration: 1.8,
          autoAlpha: 1,
          y: 0,
          scale: 1,
          filter: "blur(0px)",
          rotationX: 0,
          ease: "expo.out",
        })
        .to(
          ".text-days",
          {
            duration: 1.4,
            clipPath: "inset(0 0% 0 0)",
            ease: "power4.inOut",
          },
          "-=1.0",
        );

      const scrollTl = gsap.timeline({
        scrollTrigger: {
          id: "cinematic-hero",
          trigger: containerRef.current,
          start: "top top",
          end: "+=7000",
          pin: true,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      scrollTl
        .to(
          [".hero-text-wrapper", ".bg-grid-theme"],
          {
            scale: 1.15,
            filter: "blur(20px)",
            opacity: 0.2,
            ease: "power2.inOut",
            duration: 2,
          },
          0,
        )
        .to(".main-card", { y: 0, ease: "power3.inOut", duration: 2 }, 0)
        .to(".main-card", {
          width: "100%",
          height: "100%",
          borderRadius: "0px",
          ease: "power3.inOut",
          duration: 1.5,
        })
        .fromTo(
          ".mockup-scroll-wrapper",
          {
            y: 300,
            z: -500,
            rotationX: 50,
            rotationY: -30,
            autoAlpha: 0,
            scale: 0.6,
          },
          {
            y: 0,
            z: 0,
            rotationX: 0,
            rotationY: 0,
            autoAlpha: 1,
            scale: 1,
            ease: "expo.out",
            duration: 2.5,
          },
          "-=0.8",
        )
        .fromTo(
          ".device-laptop",
          { y: 80, autoAlpha: 0, scale: 0.92 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            ease: "expo.out",
            duration: 1.6,
          },
          "-=1.8",
        )
        .fromTo(
          ".device-tablet",
          { y: 70, autoAlpha: 0, scale: 0.92 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            ease: "expo.out",
            duration: 1.5,
          },
          "-=1.3",
        )
        .fromTo(
          ".device-phone",
          { y: 60, autoAlpha: 0, scale: 0.92 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            ease: "back.out(1.1)",
            duration: 1.4,
          },
          "-=1.2",
        )
        .fromTo(
          ".phone-widget",
          { y: 40, autoAlpha: 0, scale: 0.95 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            stagger: 0.12,
            ease: "back.out(1.2)",
            duration: 1.5,
          },
          "-=1.2",
        )
        .to(
          ".progress-ring",
          { strokeDashoffset: 50, duration: 2, ease: "power3.inOut" },
          "-=1.2",
        )
        .to(
          ".counter-val",
          {
            innerHTML: metricValue,
            snap: { innerHTML: 1 },
            duration: 2,
            ease: "expo.out",
          },
          "-=2.0",
        )
        .fromTo(
          ".floating-badge",
          { y: 100, autoAlpha: 0, scale: 0.7, rotationZ: -10 },
          {
            y: 0,
            autoAlpha: 1,
            scale: 1,
            rotationZ: 0,
            ease: "back.out(1.5)",
            duration: 1.5,
            stagger: 0.2,
          },
          "-=2.0",
        )
        .fromTo(
          ".card-left-text",
          { x: -50, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, ease: "power4.out", duration: 1.5 },
          "-=1.5",
        )
        .fromTo(
          ".card-right-text",
          { x: 50, autoAlpha: 0, scale: 0.8 },
          {
            x: 0,
            autoAlpha: 1,
            scale: 1,
            ease: "expo.out",
            duration: 1.5,
          },
          "<",
        )
        .addLabel("services")
        .to({}, { duration: 2.5 })
        .set(".hero-text-wrapper", { autoAlpha: 0 })
        .set(".cta-wrapper", { autoAlpha: 1 })
        .to({}, { duration: 1.5 })
        .to(
          [
            ".mockup-scroll-wrapper",
            ".floating-badge",
            ".card-left-text",
            ".card-right-text",
          ],
          {
            scale: 0.9,
            y: -40,
            z: -200,
            autoAlpha: 0,
            ease: "power3.in",
            duration: 1.2,
            stagger: 0.05,
          },
        )
        // Responsive card pullback sizing
        .to(
          ".main-card",
          {
            width: isMobile ? "92vw" : "85vw",
            height: isMobile ? "92vh" : "85vh",
            borderRadius: isMobile ? "32px" : "40px",
            ease: "expo.inOut",
            duration: 1.8,
          },
          "pullback",
        )
        .to(
          ".cta-wrapper",
          {
            scale: 1,
            filter: "blur(0px)",
            ease: "expo.inOut",
            duration: 1.8,
          },
          "pullback",
        )
        .to(".main-card", {
          y: -window.innerHeight - 300,
          ease: "power3.in",
          duration: 1.5,
        });
    }, containerRef);

    return () => ctx.revert();
  }, [metricValue]);

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative w-screen h-screen overflow-hidden flex items-center justify-center bg-background text-foreground font-sans antialiased",
        className,
      )}
      style={{ perspective: "1500px" }}
      {...props}
    >
      <style dangerouslySetInnerHTML={{ __html: INJECTED_STYLES }} />
      <div className="film-grain" aria-hidden="true" />
      <div
        className="bg-grid-theme absolute inset-0 z-0 pointer-events-none opacity-50"
        aria-hidden="true"
      />

      {/* BACKGROUND LAYER: Hero Texts */}
      <div className="hero-text-wrapper absolute z-10 flex flex-col items-center justify-center text-center w-screen px-4 will-change-transform transform-style-3d">
        <h1 className="text-track gsap-reveal text-3d-matte text-5xl md:text-7xl lg:text-[6rem] font-bold tracking-tight mb-2">
          {tagline1}
        </h1>
        <h1 className="text-days gsap-reveal text-silver-matte text-5xl md:text-7xl lg:text-[6rem] font-extrabold tracking-tighter">
          {tagline2}
        </h1>
      </div>

      {/* BACKGROUND LAYER 2: Contact form CTA */}
      <div className="cta-wrapper absolute inset-0 z-10 flex items-center justify-center overflow-y-auto overscroll-contain px-3 py-20 gsap-reveal pointer-events-auto will-change-transform sm:px-4">
        <HeroWhatsAppContactForm
          heading={ctaHeading}
          description={ctaDescription}
        />
      </div>

      {/* FOREGROUND LAYER: The Physical Deep Blue Card */}
      <div
        className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
        style={{ perspective: "1500px" }}
      >
        <div
          ref={mainCardRef}
          className="main-card premium-depth-card relative overflow-hidden gsap-reveal flex items-center justify-center pointer-events-auto w-[92vw] md:w-[85vw] h-[92vh] md:h-[85vh] rounded-[32px] md:rounded-[40px]"
        >
          <div className="card-sheen" aria-hidden="true" />

          {/* DYNAMIC RESPONSIVE GRID: Flex-col on mobile to force order, Grid on desktop */}
          <div className="relative z-10 mx-auto flex h-full w-full max-w-[96rem] flex-col items-center justify-evenly px-4 py-6 lg:grid lg:grid-cols-[0.7fr_2.2fr_0.7fr] lg:gap-3 lg:px-8 lg:py-0">
            {/* 1. TOP (Mobile) / RIGHT (Desktop): BRAND NAME */}
            <div className="card-right-text gsap-reveal order-1 z-20 flex w-full justify-center lg:order-3 lg:justify-end">
              <h2 className="text-card-silver-matte text-5xl font-black uppercase tracking-tighter md:text-[5.5rem] lg:mt-0 lg:text-[7rem]">
                {brandName}
              </h2>
            </div>

            {/* 2. MIDDLE: Website + Tablet + Mobile cluster */}
            <div
              id="services"
              className="mockup-scroll-wrapper order-2 z-10 relative flex h-[400px] w-full items-center justify-center lg:order-2 lg:h-[620px]"
              style={{ perspective: "1400px" }}
            >
              <div className="relative flex h-full w-full items-center justify-center scale-[0.48] sm:scale-[0.58] md:scale-[0.72] lg:scale-[0.88] xl:scale-100">
                <div
                  ref={mockupRef}
                  className="relative flex items-end justify-center gap-5 will-change-transform transform-style-3d sm:gap-6 md:gap-8"
                >
                  {/* Website — laptop (left) */}
                  <div
                    className="device-laptop relative z-[5] w-[360px] shrink-0 origin-bottom"
                    style={{ transform: "rotateY(-14deg) rotateX(4deg)" }}
                    aria-hidden="true"
                  >
                    <div className="laptop-chassis overflow-hidden rounded-t-[14px]">
                      <div className="laptop-lid relative aspect-[16/10] w-full overflow-hidden rounded-t-[12px] p-[7px]">
                        <div className="relative h-full w-full overflow-hidden rounded-[6px] bg-[#070b14] text-white">
                          <div className="screen-glare pointer-events-none absolute inset-0 z-20" />
                          <div className="flex h-7 items-center gap-1.5 border-b border-white/5 bg-[#0c1220] px-3">
                            <span className="h-2 w-2 rounded-full bg-red-400/70" />
                            <span className="h-2 w-2 rounded-full bg-amber-400/70" />
                            <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
                            <div className="ml-3 flex h-4 flex-1 items-center rounded-full bg-white/5 px-2">
                              <span className="truncate text-[8px] text-white/35">
                                jnovasystems.com
                              </span>
                            </div>
                          </div>
                          <div className="grid h-[calc(100%-1.75rem)] grid-cols-[72px_1fr] gap-2 p-2.5">
                            <div className="phone-widget space-y-1.5 rounded-lg bg-white/[0.03] p-2">
                              <div className="mb-2 h-2 w-10 rounded bg-white/20" />
                              <div className="h-1.5 w-full rounded bg-white/10" />
                              <div className="h-1.5 w-4/5 rounded bg-white/10" />
                              <div className="h-1.5 w-full rounded bg-brand-accent/40" />
                              <div className="h-1.5 w-3/5 rounded bg-white/10" />
                            </div>
                            <div className="space-y-2">
                              <div className="phone-widget flex items-center justify-between">
                                <div>
                                  <div className="text-[9px] font-bold uppercase tracking-widest text-white/40">
                                    Website
                                  </div>
                                  <div className="text-sm font-semibold tracking-tight text-white">
                                    Product Dashboard
                                  </div>
                                </div>
                                <div className="rounded-md border border-brand-accent/30 bg-brand-accent/15 px-2 py-1 text-[8px] font-semibold text-brand-accent">
                                  Live
                                </div>
                              </div>
                              <div className="phone-widget grid grid-cols-3 gap-1.5">
                                <div className="widget-depth rounded-md p-2">
                                  <div className="mb-1 text-[7px] uppercase tracking-wider text-white/35">
                                    Web
                                  </div>
                                  <div className="text-sm font-bold text-white">18</div>
                                </div>
                                <div className="widget-depth rounded-md p-2">
                                  <div className="mb-1 text-[7px] uppercase tracking-wider text-white/35">
                                    Mobile
                                  </div>
                                  <div className="text-sm font-bold text-white">22</div>
                                </div>
                                <div className="widget-depth rounded-md p-2">
                                  <div className="mb-1 text-[7px] uppercase tracking-wider text-white/35">
                                    Games
                                  </div>
                                  <div className="text-sm font-bold text-white">10</div>
                                </div>
                              </div>
                              <div className="phone-widget widget-depth h-16 rounded-md p-2">
                                <div className="mb-2 flex items-end gap-1 h-10">
                                  <div className="w-full rounded-sm bg-blue-500/40 h-[35%]" />
                                  <div className="w-full rounded-sm bg-blue-500/55 h-[55%]" />
                                  <div className="w-full rounded-sm bg-brand-accent/70 h-[80%]" />
                                  <div className="w-full rounded-sm bg-blue-500/50 h-[45%]" />
                                  <div className="w-full rounded-sm bg-emerald-400/50 h-[65%]" />
                                  <div className="w-full rounded-sm bg-blue-500/60 h-[90%]" />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="laptop-base relative h-3 w-[108%] -translate-x-[4%] rounded-b-xl">
                      <div className="laptop-trackpad absolute left-1/2 top-0.5 h-1.5 w-16 -translate-x-1/2 rounded-sm" />
                    </div>
                  </div>

                  {/* Tablet (center) */}
                  <div
                    className="device-tablet relative z-[15] shrink-0 origin-bottom"
                    style={{ transform: "rotateY(-4deg) rotateX(3deg)" }}
                    aria-hidden="true"
                  >
                    <div className="tablet-bezel relative h-[380px] w-[270px] rounded-[2rem]">
                      <div className="absolute inset-[6px] overflow-hidden rounded-[1.55rem] bg-[#050914] text-white shadow-[inset_0_0_15px_rgba(0,0,0,1)]">
                        <div className="screen-glare pointer-events-none absolute inset-0 z-20" />
                        <div className="absolute left-1/2 top-[8px] z-30 h-[5px] w-16 -translate-x-1/2 rounded-full bg-black/80" />
                        <div className="relative flex h-full flex-col px-4 pb-5 pt-8">
                          <div className="phone-widget mb-4 flex items-center justify-between">
                            <div>
                              <div className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">
                                Tablet
                              </div>
                              <div className="text-lg font-bold tracking-tight text-white">
                                Design Board
                              </div>
                            </div>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-bold">
                              UI
                            </div>
                          </div>
                          <div className="phone-widget mb-3 grid grid-cols-2 gap-2">
                            <div className="widget-depth aspect-[4/3] rounded-xl p-2">
                              <div className="mb-2 h-2 w-12 rounded bg-white/25" />
                              <div className="h-full rounded-lg bg-gradient-to-br from-blue-500/20 to-transparent" />
                            </div>
                            <div className="widget-depth aspect-[4/3] rounded-xl p-2">
                              <div className="mb-2 h-2 w-10 rounded bg-white/25" />
                              <div className="h-full rounded-lg bg-gradient-to-br from-brand-accent/25 to-transparent" />
                            </div>
                          </div>
                          <div className="phone-widget widget-depth mb-2 rounded-xl p-3">
                            <div className="mb-1.5 h-2 w-24 rounded bg-neutral-300" />
                            <div className="h-1.5 w-16 rounded bg-neutral-600" />
                          </div>
                          <div className="phone-widget widget-depth rounded-xl p-3">
                            <div className="mb-1.5 h-2 w-20 rounded bg-neutral-300" />
                            <div className="h-1.5 w-28 rounded bg-neutral-600" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mobile — phone (right) */}
                  <div
                    className="device-phone relative z-20 shrink-0 origin-bottom"
                    style={{ transform: "rotateY(12deg) rotateX(3deg)" }}
                  >
                    <div className="iphone-bezel relative flex h-[460px] w-[230px] flex-col rounded-[2.75rem]">
                      <div
                        className="hardware-btn absolute top-[110px] -left-[3px] z-0 h-[22px] w-[3px] rounded-l-md"
                        aria-hidden="true"
                      />
                      <div
                        className="hardware-btn absolute top-[145px] -left-[3px] z-0 h-[40px] w-[3px] rounded-l-md"
                        aria-hidden="true"
                      />
                      <div
                        className="hardware-btn absolute top-[200px] -left-[3px] z-0 h-[40px] w-[3px] rounded-l-md"
                        aria-hidden="true"
                      />
                      <div
                        className="hardware-btn absolute top-[155px] -right-[3px] z-0 h-[64px] w-[3px] scale-x-[-1] rounded-r-md"
                        aria-hidden="true"
                      />

                      <div className="absolute inset-[7px] z-10 overflow-hidden rounded-[2.25rem] bg-[#050914] text-white shadow-[inset_0_0_15px_rgba(0,0,0,1)]">
                        <div
                          className="screen-glare pointer-events-none absolute inset-0 z-40"
                          aria-hidden="true"
                        />
                        <div className="absolute top-[5px] left-1/2 z-50 flex h-[26px] w-[90px] -translate-x-1/2 items-center justify-end rounded-full bg-black px-3 shadow-[inset_0_-1px_2px_rgba(255,255,255,0.1)]">
                          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                        </div>

                        <div className="relative flex h-full flex-col px-4 pb-7 pt-11">
                          <div className="phone-widget mb-6 flex items-center justify-between">
                            <div className="flex flex-col">
                              <span className="mb-1 text-[9px] font-bold uppercase tracking-widest text-neutral-400">
                                Mobile
                              </span>
                              <span className="text-lg font-bold tracking-tight text-white drop-shadow-md">
                                App Build
                              </span>
                            </div>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xs font-bold text-neutral-200 shadow-lg shadow-black/50">
                              JS
                            </div>
                          </div>

                          <div className="phone-widget relative mx-auto mb-6 flex h-36 w-36 items-center justify-center drop-shadow-[0_15px_25px_rgba(0,0,0,0.8)]">
                            <svg
                              className="absolute inset-0 h-full w-full"
                              aria-hidden="true"
                            >
                              <circle
                                cx="72"
                                cy="72"
                                r="52"
                                fill="none"
                                stroke="rgba(255,255,255,0.03)"
                                strokeWidth="10"
                              />
                              <circle
                                className="progress-ring"
                                cx="72"
                                cy="72"
                                r="52"
                                fill="none"
                                stroke="#3B82F6"
                                strokeWidth="10"
                              />
                            </svg>
                            <div className="z-10 flex flex-col items-center text-center">
                              <span className="counter-val text-3xl font-extrabold tracking-tighter text-white">
                                0
                              </span>
                              <span className="mt-0.5 text-[7px] font-bold uppercase tracking-[0.1em] text-blue-200/50">
                                {metricLabel}
                              </span>
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            <div className="phone-widget widget-depth flex items-center rounded-2xl p-2.5">
                              <div className="mr-2.5 flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/20 bg-gradient-to-br from-blue-500/20 to-blue-600/5 shadow-inner">
                                <svg
                                  className="h-3.5 w-3.5 text-blue-400 drop-shadow-md"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                  aria-hidden="true"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                              </div>
                              <div className="flex-1">
                                <div className="mb-1.5 h-1.5 w-16 rounded-full bg-neutral-300 shadow-inner" />
                                <div className="h-1 w-10 rounded-full bg-neutral-600 shadow-inner" />
                              </div>
                            </div>
                            <div className="phone-widget widget-depth flex items-center rounded-2xl p-2.5">
                              <div className="mr-2.5 flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-gradient-to-br from-emerald-500/20 to-emerald-600/5 shadow-inner">
                                <svg
                                  className="h-3.5 w-3.5 text-emerald-400 drop-shadow-md"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                  aria-hidden="true"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                              </div>
                              <div className="flex-1">
                                <div className="mb-1.5 h-1.5 w-14 rounded-full bg-neutral-300 shadow-inner" />
                                <div className="h-1 w-20 rounded-full bg-neutral-600 shadow-inner" />
                              </div>
                            </div>
                          </div>

                          <div className="absolute bottom-2 left-1/2 h-[4px] w-[110px] -translate-x-1/2 rounded-full bg-white/20 shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Floating Glass Badges */}
                  <div className="floating-badge floating-ui-badge absolute -top-2 left-0 z-30 flex items-center gap-3 rounded-xl p-3 sm:-left-6 lg:-top-4 lg:-left-10 lg:gap-4 lg:rounded-2xl lg:p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-blue-400/30 bg-gradient-to-b from-blue-500/20 to-blue-900/10 shadow-inner lg:h-10 lg:w-10">
                      <span
                        className="text-base drop-shadow-lg lg:text-xl"
                        aria-hidden="true"
                      >
                        🖥️
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold tracking-tight text-white lg:text-sm">
                        Website live
                      </p>
                      <p className="text-[10px] font-medium text-blue-200/50 lg:text-xs">
                        Web product shipped
                      </p>
                    </div>
                  </div>

                  <div className="floating-badge floating-ui-badge absolute -right-2 bottom-4 z-30 flex items-center gap-3 rounded-xl p-3 sm:-right-6 lg:-right-10 lg:bottom-8 lg:gap-4 lg:rounded-2xl lg:p-4">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-accent/30 bg-gradient-to-b from-brand-accent/20 to-brand-accent/5 shadow-inner lg:h-10 lg:w-10">
                      <span
                        className="text-base drop-shadow-lg lg:text-lg"
                        aria-hidden="true"
                      >
                        📱
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-bold tracking-tight text-white lg:text-sm">
                        Mobile + Tablet
                      </p>
                      <p className="text-[10px] font-medium text-blue-200/50 lg:text-xs">
                        Cross-platform ready
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. BOTTOM (Mobile) / LEFT (Desktop): COPY */}
            <div className="card-left-text gsap-reveal order-3 z-20 flex w-full flex-col justify-center px-4 text-center lg:order-1 lg:max-w-none lg:px-0 lg:text-left">
              <h3 className="mb-0 text-2xl font-bold tracking-tight text-white md:text-3xl lg:mb-5 lg:text-4xl">
                {cardHeading}
              </h3>
              <p className="mx-auto hidden max-w-sm text-sm font-normal leading-relaxed text-blue-100/70 md:block md:text-base lg:mx-0 lg:max-w-none lg:text-lg">
                {cardDescription}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
