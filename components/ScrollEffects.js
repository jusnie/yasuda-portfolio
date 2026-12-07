"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Drives the page's motion: Lenis smooth scroll synced with GSAP ScrollTrigger,
// pinned hero hand-off, horizontal featured work track, and a silky continuous
// GSAP right-edge white circle expansion into /projects (choreographed with HyperFrames).
export default function ScrollEffects() {
  const router = useRouter();

  useEffect(() => {
    const button = document.querySelector(".to-top");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const showTop = () => button?.classList.toggle("show", window.scrollY > 500);

    router.prefetch("/projects");

    const edgeGesture = document.getElementById("edgeGesture");
    const edgeFill = document.getElementById("edgeBubbleFill");
    let transitioning = false;

    const getExpandScale = () => Math.max((window.innerWidth * 2.4) / 48, (window.innerHeight * 2.2) / 120);

    const commitEdgeTransition = () => {
      if (transitioning || !edgeFill) return;
      transitioning = true;
      gsap.to(edgeFill, {
        scaleX: getExpandScale(),
        scaleY: getExpandScale(),
        opacity: 1,
        duration: 0.65,
        ease: "expo.inOut",
        onComplete: () => router.push("/projects"),
      });
    };

    edgeFill?.addEventListener("click", commitEdgeTransition);

    if (calm) {
      const toTop = () => window.scrollTo({ top: 0, behavior: "auto" });
      button?.addEventListener("click", toTop);
      window.addEventListener("scroll", showTop, { passive: true });
      showTop();
      return () => {
        edgeFill?.removeEventListener("click", commitEdgeTransition);
        button?.removeEventListener("click", toTop);
        window.removeEventListener("scroll", showTop);
      };
    }

    // 1. Lenis smooth scroll synced directly to GSAP's ticker
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    const onIntroDone = () => {
      lenis.start();
      ScrollTrigger.refresh();
    };
    if (!window.__yasudaIntroDone) {
      lenis.stop();
      window.addEventListener("yasuda:intro-done", onIntroDone, { once: true });
    }

    lenis.on("scroll", () => {
      ScrollTrigger.update();
      showTop();
    });
    const rafTick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(rafTick);
    gsap.ticker.lagSmoothing(0);
    showTop();

    const toTop = () => lenis.scrollTo(0, { duration: 1.1 });
    button?.addEventListener("click", toTop);

    const anchors = Array.from(document.querySelectorAll('a[href^="#"]'));
    const onAnchorClick = (e) => {
      const href = e.currentTarget.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.15 });
      }
    };
    anchors.forEach((a) => a.addEventListener("click", onAnchorClick));

    const root = document.documentElement;
    root.classList.add("motion");

    // 2. Subtle GSAP magnetic pull on primary interactive controls
    const magneticCleanups = [];
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll(".button, .hero__cue, .to-top").forEach((el) => {
        const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });
        const onMove = (e) => {
          const r = el.getBoundingClientRect();
          const dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
          const dy = (e.clientY - (r.top + r.height / 2)) * 0.2;
          xTo(dx);
          yTo(dy);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
        };
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        magneticCleanups.push(() => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        });
      });
    }

    let safety = 0;
    const ctx = gsap.context(() => {
      // Read-out bar.
      gsap.to(".progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
      });

      // Quiet entrances.
      gsap.set(".reveal", { opacity: 0, y: 18 });
      ScrollTrigger.batch(".reveal", {
        start: "top 88%",
        once: true,
        onEnter: (batch) =>
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.55,
            ease: "power3.out",
            stagger: 0.06,
            overwrite: true,
          }),
      });

      safety = setTimeout(() => {
        gsap.utils.toArray(".reveal").forEach((el) => {
          const box = el.getBoundingClientRect();
          const onScreen = box.top < window.innerHeight && box.bottom > 0;
          if (onScreen && getComputedStyle(el).opacity === "0") {
            gsap.to(el, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", overwrite: true });
          }
        });
      }, 700);

      // 1. Hero pin hand-off (created BEFORE sections below it in DOM order).
      const hero = document.querySelector(".hero");
      if (hero) {
        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "+=60%",
            scrub: 0.6,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
          },
        });

        heroTl
          .to(".hero__meta, .hero__cue", { opacity: 0, y: 10, duration: 0.25, ease: "power1.out" }, 0)
          .to(".stage", { y: -24, duration: 0.6, ease: "power2.inOut" }, 0)
          .to(".stage", { y: -170, opacity: 0, duration: 0.45, ease: "power2.in" }, 0.55);
      }

      // 2. Featured work horizontal slide (0..0.64) -> silky pure white edge-circle
      //    glide-in (0.64..0.78) -> continuous expo.inOut full-screen expansion (0.76..1.0)
      const track = document.querySelector(".track");
      const work = document.querySelector(".horizontal");
      if (track && work) {
        if (edgeFill) {
          gsap.set(edgeFill, { x: 0, yPercent: -50, scaleX: 0, scaleY: 0.55, opacity: 0 });
        }

        const workTl = gsap.timeline({
          scrollTrigger: {
            trigger: work,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.75,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (edgeGesture) {
                edgeGesture.style.pointerEvents = self.progress > 0.68 ? "auto" : "none";
              }
              if (self.progress >= 0.965 && !transitioning) {
                transitioning = true;
                lenis.stop();
                router.push("/projects");
              }
            },
          },
        });

        // Slide horizontally through Projects 01 -> 04
        workTl.to(
          track,
          {
            x: () => -Math.max(0, track.scrollWidth - window.innerWidth),
            ease: "none",
            duration: 0.64,
          },
          0
        );

        // White edge bump bulges cleanly out of the right bezel (zero gap from screen edge)
        if (edgeFill) {
          workTl.to(
            edgeFill,
            {
              scaleX: 1,
              scaleY: 1,
              opacity: 1,
              duration: 0.14,
              ease: "power3.out",
            },
            0.64
          );
          // Bumping further expands it seamlessly from the right edge across the entire screen
          workTl.to(
            edgeFill,
            {
              scaleX: () => getExpandScale(),
              scaleY: () => getExpandScale(),
              duration: 0.24,
              ease: "expo.inOut",
            },
            0.76
          );
        }
      }

      // 3. Journey line draw (below #work in DOM order).
      gsap.to(".timeline", {
        "--fill": 1,
        ease: "none",
        scrollTrigger: { trigger: ".timeline", start: "top 78%", end: "bottom 55%", scrub: true },
      });
    });

    ScrollTrigger.sort();
    ScrollTrigger.refresh();

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      window.removeEventListener("yasuda:intro-done", onIntroDone);
      edgeFill?.removeEventListener("click", commitEdgeTransition);
      button?.removeEventListener("click", toTop);
      anchors.forEach((a) => a.removeEventListener("click", onAnchorClick));
      magneticCleanups.forEach((fn) => fn());
      gsap.ticker.remove(rafTick);
      lenis.destroy();
      clearTimeout(safety);
      ctx.revert();
      root.classList.remove("motion");
    };
  }, [router]);

  return <div className="progress" aria-hidden="true" />;
}
