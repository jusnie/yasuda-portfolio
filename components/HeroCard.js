"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// The 3D lanyard pulls in three.js (~200 KB gzipped), so it is code-split and
// imported after hydration instead of shipping with the first paint.
const Lanyard3D = dynamic(() => import("./Lanyard3D"), { ssr: false });

// finish="holographicSubtle" is the component's foil shader at 18% strength:
// the laminate catches a little colour as the card turns, without turning the
// card into a rainbow.
export default function HeroCard() {
  const [narrow, setNarrow] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 720px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);

    // Preload the Lanyard3D chunk while the liquid intro plays so the ID card
    // drops with zero delay the instant the intro finishes expanding.
    import("./Lanyard3D");

    if (window.__yasudaIntroDone) {
      setIntroDone(true);
    } else {
      const onDone = () => setIntroDone(true);
      window.addEventListener("yasuda:intro-done", onDone, { once: true });
      return () => {
        mq.removeEventListener("change", sync);
        window.removeEventListener("yasuda:intro-done", onDone);
      };
    }

    return () => mq.removeEventListener("change", sync);
  }, []);

  // Hold the 3D ID card until the liquid intro finishes so it drops right after!
  if (!introDone) return null;

  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

  return (
    <Lanyard3D
      frontImage={`${base}/card/front.webp`}
      backImage={`${base}/card/back.webp`}
      frontVideo={`${base}/card/front.mp4`}
      backVideo={`${base}/card/back.mp4`}
      cardColor="#121317"
      finish="holographicSubtle"
      metal="silver"
      orientation="portrait"
      anchor="center"
      strapLength={narrow ? 0.32 : 0.4}
      size={narrow ? 0.56 : 0.72}
    />
  );
}
