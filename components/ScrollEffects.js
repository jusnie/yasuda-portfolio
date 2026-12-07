"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// Drives the page's motion. One authored moment — the hero pin where the badge
// turns over and the camera pulls away — and quiet supporting states under it.
export default function ScrollEffects() {
  useEffect(() => {
    const button = document.querySelector(".to-top");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const toTop = () => window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    const showTop = () => button?.classList.toggle("show", window.scrollY > 500);
    button?.addEventListener("click", toTop);
    window.addEventListener("scroll", showTop, { passive: true });
    showTop();

    if (calm) {
      return () => {
        button?.removeEventListener("click", toTop);
        window.removeEventListener("scroll", showTop);
      };
    }

    const root = document.documentElement;
    root.classList.add("motion");

    let safety = 0;
    const ctx = gsap.context(() => {
      // Read-out bar.
      gsap.to(".progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
      });

      // Quiet entrances: a sibling stagger when things arrive as a group, never
      // one identical fly-in for every section.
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

      // Safety net: anything already on screen when the page is restored from
      // cache or the triggers are rebuilt must never stay invisible.
      safety = setTimeout(() => {
        gsap.utils.toArray(".reveal").forEach((el) => {
          const box = el.getBoundingClientRect();
          const onScreen = box.top < window.innerHeight && box.bottom > 0;
          if (onScreen && getComputedStyle(el).opacity === "0") {
            gsap.to(el, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", overwrite: true });
          }
        });
      }, 700);

      // The journey line draws itself as the list comes into view.
      gsap.to(".timeline", {
        "--fill": 1,
        ease: "none",
        scrollTrigger: { trigger: ".timeline", start: "top 78%", end: "bottom 55%", scrub: true },
      });

      // Work slides sideways while the section is held.
      const track = document.querySelector(".track");
      const work = document.querySelector(".horizontal");
      if (track && work) {
        gsap.to(track, {
          x: () => -(track.scrollWidth - window.innerWidth),
          ease: "none",
          scrollTrigger: {
            trigger: work,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
      }

      // The focal moment: the hero holds, the badge leans and turns over, then
      // the camera pulls the room away to hand over to the first section.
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

    });

    // Fonts change the measurements the triggers were built on.
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      button?.removeEventListener("click", toTop);
      window.removeEventListener("scroll", showTop);
      clearTimeout(safety);
      ctx.revert();
      root.classList.remove("motion");
    };
  }, []);

  return <div className="progress" aria-hidden="true" />;
}
