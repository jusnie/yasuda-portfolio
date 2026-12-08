"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { allDemos, demoCategories } from "../app/data";
import VenomInkEntrance from "./VenomInkEntrance";

function MiniDemoInteractive({ demo }) {
  const [cartCount, setCartCount] = useState(1);
  const [booked, setBooked] = useState({});
  const [plan, setPlan] = useState("monthly");
  const [urlInput, setUrlInput] = useState("https://youtu.be/yasuda-dev-demo-4k");
  const [format, setFormat] = useState(demo.demoType === "mp3" ? "MP3 · 320kbps" : "MP4 · 4K 60fps");
  const [converting, setConverting] = useState(false);
  const [doneConvert, setDoneConvert] = useState(false);
  const [period, setPeriod] = useState("30D");

  const runConvert = () => {
    setConverting(true);
    setDoneConvert(false);
    setTimeout(() => {
      setConverting(false);
      setDoneConvert(true);
    }, 900);
  };

  if (demo.demoType === "beauty" || demo.demoType === "ecommerce") {
    const items =
      demo.demoType === "beauty"
        ? [
            { name: "Velvet Peptide Serum", price: "$64", tag: "Bestseller" },
            { name: "Barrier Dew Cleanser", price: "$38", tag: "Hydrating" },
            { name: "Botanical Night Oil", price: "$78", tag: "New Drop" },
          ]
        : [
            { name: "Heavyweight Boxy Tee", price: "$58", tag: "400 GSM" },
            { name: "Technical Cargo Pant", price: "$128", tag: "Limited" },
            { name: "Structured Wool Cap", price: "$42", tag: "Restocked" },
          ];
    return (
      <div className="demo-ui demo-ui--light">
        <div className="demo-ui__nav">
          <strong>{demo.title}</strong>
          <div className="demo-ui__nav-right">
            <span>Shop</span>
            <span>Lookbook</span>
            <span className="demo-ui__bag">Bag ({cartCount})</span>
          </div>
        </div>
        <div className="demo-ui__hero" style={{ borderColor: demo.accent }}>
          <span className="demo-ui__eyebrow" style={{ color: demo.accent }}>
            {demo.category.toUpperCase()} COLLECTION · 2026
          </span>
          <h4>{demo.tagline}</h4>
          <p>Tap any item below to test the live cart interaction inside this demo.</p>
        </div>
        <div className="demo-ui__grid">
          {items.map((item) => (
            <div key={item.name} className="demo-ui__product">
              <div className="demo-ui__swatch" style={{ background: demo.surface }}>
                <span>{item.tag}</span>
              </div>
              <div className="demo-ui__pinfo">
                <strong>{item.name}</strong>
                <span>{item.price}</span>
              </div>
              <button
                type="button"
                className="demo-ui__btn"
                style={{ background: demo.accent }}
                onClick={() => setCartCount((c) => c + 1)}
              >
                + Add to Bag
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (demo.demoType === "gym") {
    const classes = [
      { id: "hiit", time: "07:00 AM", name: "Metabolic HIIT", coach: "Coach Kenji", spots: 4 },
      { id: "strength", time: "12:30 PM", name: "Barbell Strength", coach: "Coach Maya", spots: 6 },
      { id: "boxing", time: "06:15 PM", name: "Conditioning Boxing", coach: "Coach Ren", spots: 2 },
    ];
    return (
      <div className="demo-ui demo-ui--dark">
        <div className="demo-ui__nav">
          <strong>IRONPULSE ATHLETICS</strong>
          <div className="demo-ui__toggle">
            <button type="button" className={plan === "monthly" ? "active" : ""} onClick={() => setPlan("monthly")}>
              $59/mo
            </button>
            <button type="button" className={plan === "annual" ? "active" : ""} onClick={() => setPlan("annual")}>
              $45/mo (Annual)
            </button>
          </div>
        </div>
        <div className="demo-ui__hero">
          <span className="demo-ui__eyebrow" style={{ color: "#e5484d" }}>
            TODAY&apos;S LIVE SCHEDULE · {plan === "annual" ? "SAVE 24%" : "FLEX PASS"}
          </span>
          <h4>Train with precision. Book a floor spot in one tap.</h4>
        </div>
        <div className="demo-ui__list">
          {classes.map((c) => {
            const isBooked = !!booked[c.id];
            return (
              <div key={c.id} className="demo-ui__row">
                <div>
                  <small>{c.time} · {c.coach}</small>
                  <strong>{c.name}</strong>
                </div>
                <button
                  type="button"
                  className={`demo-ui__btn ${isBooked ? "demo-ui__btn--done" : ""}`}
                  onClick={() => setBooked((b) => ({ ...b, [c.id]: !b[c.id] }))}
                >
                  {isBooked ? "Spot Reserved ✓" : `Book (${c.spots} left)`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (demo.demoType === "mp3" || demo.demoType === "video") {
    const formats =
      demo.demoType === "mp3"
        ? ["MP3 · 128kbps", "MP3 · 256kbps", "MP3 · 320kbps", "WAV · Lossless"]
        : ["MP4 · 720p", "MP4 · 1080p", "MP4 · 4K 60fps", "WebM · VP9"];
    return (
      <div className="demo-ui demo-ui--dark">
        <div className="demo-ui__nav">
          <strong>{demo.title}</strong>
          <span className="demo-ui__pill" style={{ borderColor: demo.accent, color: demo.accent }}>
            FFMPEG ENGINE READY
          </span>
        </div>
        <div className="demo-ui__hero">
          <span className="demo-ui__eyebrow" style={{ color: demo.accent }}>
            {demo.demoType === "mp3" ? "AUDIO EXTRACTOR" : "ULTRA-HD VIDEO SAVER"}
          </span>
          <h4>Paste any media URL and pick your output preset.</h4>
        </div>
        <div className="demo-ui__input-row">
          <input value={urlInput} onChange={(e) => setUrlInput(e.target.value)} aria-label="Media URL" />
          <button
            type="button"
            className="demo-ui__btn"
            style={{ background: demo.accent }}
            onClick={runConvert}
          >
            {converting ? "Processing..." : "Convert Now"}
          </button>
        </div>
        <div className="demo-ui__formats">
          {formats.map((f) => (
            <button
              key={f}
              type="button"
              className={`demo-ui__chip ${format === f ? "active" : ""}`}
              onClick={() => {
                setFormat(f);
                setDoneConvert(false);
              }}
            >
              {f}
            </button>
          ))}
        </div>
        {doneConvert && (
          <div className="demo-ui__status">
            <span>✓ Ready: <strong>yasuda_track.{demo.demoType === "mp3" ? "mp3" : "mp4"}</strong> ({format})</span>
            <small>Simulated client preview</small>
          </div>
        )}
      </div>
    );
  }

  // Business / SaaS interactive preview
  const metrics =
    period === "30D"
      ? [
          { label: "Monthly Revenue", val: "$48,920", delta: "+18.4%" },
          { label: "Active Clients", val: "124", delta: "+12" },
          { label: "Avg Response", val: "42ms", delta: "99.98% Uptime" },
        ]
      : [
          { label: "Quarterly Revenue", val: "$146,300", delta: "+31.2%" },
          { label: "Active Clients", val: "168", delta: "+44" },
          { label: "Avg Response", val: "38ms", delta: "99.99% Uptime" },
        ];

  return (
    <div className="demo-ui demo-ui--light">
      <div className="demo-ui__nav">
        <strong>{demo.title}</strong>
        <div className="demo-ui__toggle demo-ui__toggle--light">
          <button type="button" className={period === "30D" ? "active" : ""} onClick={() => setPeriod("30D")}>
            30 Days
          </button>
          <button type="button" className={period === "90D" ? "active" : ""} onClick={() => setPeriod("90D")}>
            90 Days
          </button>
        </div>
      </div>
      <div className="demo-ui__hero">
        <span className="demo-ui__eyebrow" style={{ color: demo.accent }}>
          {demo.category.toUpperCase()} · LIVE WORKSPACE
        </span>
        <h4>{demo.tagline}</h4>
      </div>
      <div className="demo-ui__grid">
        {metrics.map((m) => (
          <div key={m.label} className="demo-ui__stat">
            <small>{m.label}</small>
            <strong>{m.val}</strong>
            <span style={{ color: demo.accent }}>{m.delta}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const TITLE_LETTERS = ["P", "r", "o", "j", "e", "c", "t", "s", "."];

export default function ProjectsHub() {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid"); // "grid" | "index"
  const [hoveredDemo, setHoveredDemo] = useState(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [activeDemo, setActiveDemo] = useState(null);
  const [viewport, setViewport] = useState("desktop");
  const [leaving, setLeaving] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  const pageRef = useRef(null);
  const gridRef = useRef(null);
  const searchInputRef = useRef(null);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  // Keyboard "/" shortcut to focus command search bar, Escape to clear/close modal
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && document.activeElement !== searchInputRef.current && !activeDemo) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        if (activeDemo) setActiveDemo(null);
        else if (document.activeElement === searchInputRef.current) {
          setSearchQuery("");
          searchInputRef.current?.blur();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeDemo]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = allDemos.filter((d) => {
    const matchesCat = activeCategory === "All" || d.category === activeCategory;
    if (!matchesCat) return false;
    if (!normalizedQuery) return true;
    const hay = `${d.title} ${d.category} ${d.tagline} ${d.description} ${d.tags.join(" ")}`.toLowerCase();
    return hay.includes(normalizedQuery);
  });

  useEffect(() => {
    if (!introDone || !gridRef.current) return;
    gsap.fromTo(
      gridRef.current.children,
      { opacity: 0, y: 16, scale: 0.98 },
      { opacity: 1, y: 0, scale: 1, duration: 0.38, ease: "power2.out", stagger: 0.035, overwrite: true }
    );
  }, [activeCategory, viewMode, normalizedQuery, introDone]);

  const goBackHome = () => {
    if (leaving) return;
    setLeaving(true);
    sessionStorage.setItem("yasuda:skip-intro", "1");
    setTimeout(() => {
      router.push("/");
    }, 360);
  };

  const industryCount = new Set(allDemos.map((d) => d.category)).size;

  return (
    <div className={`projects-page ${!introDone ? "projects-page--cutscene" : ""}`} ref={pageRef}>
      {/* Glossy Venom Symbiote Ink Entrance (starts 100% blank cutscene -> Back btn -> Projects. -> Search -> Bounce across Categories & Cards) */}
      {!introDone && <VenomInkEntrance containerRef={pageRef} onComplete={handleIntroComplete} />}

      {/* Reverse dark slide transition when returning home */}
      <div className={`return-veil ${leaving ? "return-veil--active" : ""}`} aria-hidden="true" />

      <header className="ph-nav" data-venom="nav">
        <button type="button" className="ph-back" data-venom="back" onClick={goBackHome}>
          <span aria-hidden="true">←</span>
          <span>
            Yasuda<span className="ph-dot">.</span>Dev
          </span>
        </button>
        <div className="ph-nav__meta">
          ARCHIVE // <strong>0{allDemos.length}</strong> LIVE DEMOS · 2026
        </div>
      </header>

      <main className="ph-main">
        <section className="ph-header">
          <div className="ph-masthead">
            <div>
              <p className="ph-eyebrow" data-venom="eyebrow">
                04 // SELECTED ARCHIVE
              </p>
              <h1 className="ph-title ph-title--mono" aria-label="Projects.">
                {TITLE_LETTERS.map((ch, idx) => (
                  <span
                    key={idx}
                    data-venom={`letter-${idx}`}
                    className={`ph-ch ${ch === "." ? "ph-ch--dot" : ""}`}
                  >
                    {ch}
                  </span>
                ))}
              </h1>
            </div>

            <div className="ph-stats" data-venom="stats">
              <div>
                <strong>0{allDemos.length}</strong>
                <span>LIVE DEMOS</span>
              </div>
              <div>
                <strong>0{industryCount}</strong>
                <span>INDUSTRIES</span>
              </div>
            </div>
          </div>

          {/* Command Search Bar + Grid / Swiss Index View Toggle */}
          <div className="ph-toolbar">
            <label className="ph-search" data-venom="search">
              <svg
                className="ph-search__icon"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects, stacks, or industries..."
                aria-label="Search projects"
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="ph-search__clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                >
                  ✕
                </button>
              ) : (
                <kbd className="ph-kbd" aria-hidden="true">
                  /
                </kbd>
              )}
            </label>

            <div className="ph-toggle" data-venom="toggle" role="group" aria-label="Layout view">
              <button
                type="button"
                className={`ph-toggle__btn ${viewMode === "grid" ? "ph-toggle__btn--on" : ""}`}
                onClick={() => setViewMode("grid")}
              >
                ⊞ GRID
              </button>
              <button
                type="button"
                className={`ph-toggle__btn ${viewMode === "index" ? "ph-toggle__btn--on" : ""}`}
                onClick={() => setViewMode("index")}
              >
                ≡ INDEX
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="ph-filters" role="tablist" aria-label="Project categories">
            {demoCategories.map((cat, idx) => {
              const count =
                cat === "All" ? allDemos.length : allDemos.filter((d) => d.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  data-venom={`cat-${idx}`}
                  aria-selected={activeCategory === cat}
                  className={`ph-pill ${activeCategory === cat ? "ph-pill--active" : ""}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  <span>{cat}</span>
                  <sup>0{count}</sup>
                </button>
              );
            })}
          </div>
        </section>

        {filtered.length === 0 ? (
          <div className="ph-empty">
            <p>No projects matched &ldquo;{searchQuery}&rdquo;.</p>
            <button
              type="button"
              className="ph-open-btn"
              onClick={() => {
                setSearchQuery("");
                setActiveCategory("All");
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <section className="ph-grid ph-grid--bento" ref={gridRef}>
            {filtered.map((demo, idx) => (
              <article key={demo.id} className="ph-card" data-venom={`card-${idx}`}>
                <div
                  className={`ph-thumb ${demo.darkPreview ? "ph-thumb--dark" : ""}`}
                  style={{ background: demo.surface }}
                  onClick={() => setActiveDemo(demo)}
                >
                  <div className="ph-thumb__top">
                    <span
                      className={`ph-badge ${demo.darkPreview ? "ph-badge--dark" : ""}`}
                      style={{ color: demo.accent }}
                    >
                      {demo.category.toUpperCase()}
                    </span>
                    <span className={`ph-badge ${demo.darkPreview ? "ph-badge--dark" : ""}`}>
                      LIVE SANDBOX
                    </span>
                  </div>

                  <div className={`ph-mini-widget ${demo.darkPreview ? "ph-mini-widget--dark" : ""}`}>
                    <div>
                      <small style={{ color: demo.accent }}>{demo.id.toUpperCase()}.YASUDA.DEV</small>
                      <strong>{demo.title}</strong>
                    </div>
                    <span className="ph-mini-cta" style={{ background: demo.accent }}>
                      Preview ↗
                    </span>
                  </div>
                </div>

                <div className="ph-card__info">
                  <div className="ph-card__top">
                    <span className="ph-card__idx">0{idx + 1}</span>
                    <span className="ph-card__year">{demo.year}</span>
                  </div>
                  <h2>{demo.title}</h2>
                  <p>{demo.description}</p>
                  <div className="ph-card__footer">
                    <div className="ph-tags">
                      {demo.tags.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="ph-open-btn"
                      onClick={() => setActiveDemo(demo)}
                    >
                      Live Demo ↗
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <section
            className="ph-index"
            ref={gridRef}
            onMouseMove={(e) => setCursorPos({ x: e.clientX, y: e.clientY })}
            onMouseLeave={() => setHoveredDemo(null)}
          >
            {filtered.map((demo, idx) => (
              <button
                key={demo.id}
                type="button"
                className="ph-irow"
                data-venom={`card-${idx}`}
                onMouseEnter={() => setHoveredDemo(demo)}
                onFocus={() => setHoveredDemo(demo)}
                onClick={() => setActiveDemo(demo)}
              >
                <span className="ph-irow__num">0{idx + 1}</span>
                <span className="ph-irow__name">{demo.title}</span>
                <span className="ph-irow__cat">{demo.category}</span>
                <span className="ph-irow__stack">{demo.tags.join(" · ")}</span>
                <span className="ph-irow__yr">{demo.year}</span>
                <span className="ph-irow__arr" aria-hidden="true">
                  ↗
                </span>
              </button>
            ))}

            {/* Magnetic Floating Preview Card on Desktop Hover */}
            {hoveredDemo && (
              <div
                className="ph-float-preview"
                aria-hidden="true"
                style={{
                  transform: `translate3d(${Math.min(
                    (typeof window !== "undefined" ? window.innerWidth : 1200) - 300,
                    cursorPos.x + 28
                  )}px, ${Math.max(80, cursorPos.y - 95)}px, 0) rotate(-2deg)`,
                }}
              >
                <div className="ph-fp__top">
                  <span style={{ color: hoveredDemo.accent }}>{hoveredDemo.category.toUpperCase()}</span>
                  <span>LIVE SANDBOX</span>
                </div>
                <strong>{hoveredDemo.title}</strong>
                <p>{hoveredDemo.tagline}</p>
                <div className="ph-fp__cta" style={{ background: hoveredDemo.accent }}>
                  <span>Open Interactive Demo</span>
                  <span>↗</span>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Built-in Interactive Live Demo Modal */}
      {activeDemo && (
        <div className="demo-modal" role="dialog" aria-modal="true" aria-label={activeDemo.title}>
          <div className="demo-modal__backdrop" onClick={() => setActiveDemo(null)} />
          <div className="demo-modal__panel">
            <div className="demo-modal__bar">
              <div className="demo-modal__title">
                <strong>{activeDemo.title}</strong>
                <span>{activeDemo.category} · Interactive Preview</span>
              </div>
              <div className="demo-modal__controls">
                <button
                  type="button"
                  className={viewport === "desktop" ? "active" : ""}
                  onClick={() => setViewport("desktop")}
                >
                  Desktop
                </button>
                <button
                  type="button"
                  className={viewport === "mobile" ? "active" : ""}
                  onClick={() => setViewport("mobile")}
                >
                  Mobile
                </button>
                <button
                  type="button"
                  className="demo-modal__close"
                  onClick={() => setActiveDemo(null)}
                  aria-label="Close demo"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="demo-modal__stage">
              <div className={`demo-modal__frame ${viewport === "mobile" ? "demo-modal__frame--mobile" : ""}`}>
                <MiniDemoInteractive demo={activeDemo} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
