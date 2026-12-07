"use client";

// A card with a soft light that follows the pointer.
export default function Spotlight({ children }) {
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  return (
    <div className="spot" onPointerMove={move}>
      {children}
    </div>
  );
}
