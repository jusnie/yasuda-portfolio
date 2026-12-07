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
// pinned hero hand-off, horizontal featured work track, and a mobile-style
// right-edge elastic swipe gesture that slides across the screen into /projects.
export default function ScrollEffects() {
  const router = useRouter();

  useEffect(() => {
    const button = document.querySelector(".to-top");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const showTop = () => button?.classList.toggle("show", window.scrollY > 500);

    router.prefetch("/projects");

    const edgeGesture = document.getElementById("edgeGesture");
    const edgePath = document.getElementById("edgeGesturePath");
    const edgeHandle = document.getElementById("edgeGestureHandle");
    let transitioning = false;

    // Renders the mobile-style curved white sheet pulling in from the right edge (p: 0..1)
    const renderEdgeGesture = (rawP) => {
      if (!edgeGesture || !edgePath) return;
      const p = Math.max(0, Math.min(1, rawP));
      if (p <= 0.002) {
        edgeGesture.style.pointerEvents = "none";
        edgePath.setAttribute("d", "M 100 0 L 100 0 Q 100 50 100 100 L 100 100 Z");
        if (edgeHandle) {
          edgeHandle.style.opacity = "0";
          edgeHandle.style.transform = "translate3d(48px, -50%, 0) scale(0.85)";
        }
        return;
      }

      let edgeX = 100;
      let ctrlX = 100;

      if (p < 0.42) {
        // Elastic edge-pull pill peeking inward from the right screen bezel
        const u = p / 0.42;
        const ease = 1 - Math.pow(1 - u, 3);
        edgeX = 100 - ease * 3.5;
        ctrlX = 100 - ease * 34;
        edgeGesture.style.pointerEvents = u > 0.25 ? "auto" : "none";
        if (edgeHandle) {
          edgeHandle.style.opacity = String(Math.min(1, u * 1.4));
          edgeHandle.style.transform = `translate3d(${(1 - ease) * 44 - 14}px, -50%, 0) scale(${0.88 + ease * 0.12})`;
        }
      } else {
        // Gesture commits: curved white sheet slides smoothly right-to-left across the screen
        const t = (p - 0.42) / 0.58;
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        edgeX = 96.5 * (1 - ease);
        const bow = Math.sin(ease * Math.PI) * 32;
        ctrlX = Math.max(-20, edgeX - bow);
        edgeGesture.style.pointerEvents = "auto";
        if (edgeHandle) {
          const fade = Math.max(0, 1 - t * 2.4);
          edgeHandle.style.opacity = String(fade);
          edgeHandle.style.transform = `translate3d(${-14 - ease * 120}px, -50%, 0) scale(${1 + t * 0.1})`;
        }
      }

      edgePath.setAttribute(
        "d",
        `M 100 0 L ${edgeX.toFixed(2)} 0 Q ${ctrlX.toFixed(2)} 50 ${edgeX.toFixed(2)} 100 L 100 100 Z`
      );
    };

    const commitEdgeTransition = (startP = 0.42) => {
      if (transitioning) return;
      transitioning = true;
      const proxy = { p: startP };
      gsap.to(proxy, {
        p: 1,
        duration: 0.46,
        ease: "power3.inOut",
        onUpdate: () => renderEdgeGesture(proxy.p),
        onComplete: () => router.push("/projects"),
      });
    };

    const onHandleClick = () => commitEdgeTransition(0.42);
    edgeHandle?.addEventListener("click", onHandleClick);

    if (calm) {
      const toTop = () => window.scrollTo({ top: 0, behavior: "auto" });
      button?.addEventListener("click", toTop);
      window.addEventListener("scroll", showTop, { passive: true });
      showTop();
      return () => {
        edgeHandle?.removeEventListener("click", onHandleClick);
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

      // 2. Featured work horizontal slide (0..0.68) -> mobile right-edge gesture sheet (0.68..1.0)
      const track = document.querySelector(".track");
      const work = document.querySelector(".horizontal");
      if (track && work) {
        const workTl = gsap.timeline({
          scrollTrigger: {
            trigger: work,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.45,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (transitioning) return;
              if (self.progress <= 0.68) {
                renderEdgeGesture(0);
              } else {
                const edgeP = (self.progress - 0.68) / 0.32;
                renderEdgeGesture(edgeP);
                if (edgeP >= 0.96) {
                  transitioning = true;
                  lenis.stop();
                  renderEdgeGesture(1);
                  router.push("/projects");
                }
              }
            },
            onLeaveBack: () => {
              if (!transitioning) renderEdgeGesture(0);
            },
          },
        });

        // Slide horizontally through Projects 01 -> 04
        workTl.to(
          track,
          {
            x: () => -Math.max(0, track.scrollWidth - window.innerWidth),
            ease: "none",
            duration: 0.68,
          },
          0
        );
        // Hold track cleanly on Project 04 while the white edge gesture pulls across the screen
        workTl.to(track, { duration: 0.32 }, 0.68);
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
      edgeHandle?.removeEventListener("click", onHandleClick);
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
