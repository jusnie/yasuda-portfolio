// Yasuda.Dev Portfolio & Interactive Demos Data

export const profile = {
  name: "Yasuda.Dev",
  role: "Fullstack Developer",
  tagline: "I build fast, motion-crafted web products that feel alive.",
  about:
    "Fullstack developer focused on high-craft web applications, interactive 3D & GSAP motion, and scalable backends — turning ambitious ideas into fast, memorable digital products.",
  email: "hello@yasuda.dev",
  links: [
    { label: "GitHub", url: "https://github.com/jusnie" },
    { label: "Projects & Demos", url: "/projects" },
  ],
};

// 4 HyperFrames Commercial Ad Category Cards shown in the horizontal scroll showcase on Home
export const categoryCards = [
  {
    id: "website",
    title: "Website",
    desc: "High-converting brand websites, interactive storefronts, and smooth WebGL portfolios built for speed.",
    video: "/categories/website.mp4",
    poster: "/categories/website.webp",
  },
  {
    id: "app",
    title: "App",
    desc: "Fullstack web apps, SaaS dashboards, and mobile-first tools engineered with fluid real-time UX.",
    video: "/categories/app.mp4",
    poster: "/categories/app.webp",
  },
  {
    id: "animation",
    title: "Animation",
    desc: "Bespoke 3D interactions, WebGL liquid shaders, and HyperFrames motion ads crafted at 60fps.",
    video: "/categories/animation.mp4",
    poster: "/categories/animation.webp",
  },
  {
    id: "graphic-design",
    title: "Graphic Design",
    desc: "Distinctive visual identities, custom brand marks, typography systems, and editorial poster art.",
    video: "/categories/graphic-design.mp4",
    poster: "/categories/graphic-design.webp",
  },
];

// 4 Featured Projects shown in the horizontal scroll showcase on Home
export const projects = [
  {
    id: "aura-botanicals",
    title: "Aura Botanicals",
    category: "Beauty",
    year: "2026",
    text: "Luxury skincare storefront with shade/skin-type quiz, fluid cart drawer, and instant checkout.",
    tags: "Next.js · GSAP · Stripe",
    metric: "+42% Conv.",
    accent: "#e5484d",
    bg: "linear-gradient(135deg, #2a181c 0%, #151419 100%)",
  },
  {
    id: "ironpulse-gym",
    title: "IronPulse Athletics",
    category: "Gym & Fitness",
    year: "2026",
    text: "High-energy performance gym platform with live class scheduling, trainer roster, and membership builder.",
    tags: "Next.js · Tailwind · PostgreSQL",
    metric: "1.4k Members",
    accent: "#ff5c39",
    bg: "linear-gradient(135deg, #251a15 0%, #131418 100%)",
  },
  {
    id: "waverip-mp3",
    title: "WaveRip Audio & 4K",
    category: "Tools & Apps",
    year: "2026",
    text: "Fast browser-first MP3 & 4K video media converter with bitrate presets, ID3 tags, and batch queue.",
    tags: "React · Node.js · FFmpeg",
    metric: "320kbps / 4K",
    accent: "#2dd4bf",
    bg: "linear-gradient(135deg, #132426 0%, #121318 100%)",
  },
  {
    id: "kuro-studio",
    title: "Kuro Architecture",
    category: "Business",
    year: "2026",
    text: "Editorial corporate & architecture studio site with smooth Lenis scroll, case-study index, and client brief.",
    tags: "Next.js · Lenis · Three.js",
    metric: "99 Lighthouse",
    accent: "#f5b041",
    bg: "linear-gradient(135deg, #241f15 0%, #131418 100%)",
  },
];

export const demoCategories = [
  "All",
  "Beauty",
  "E-Commerce",
  "Gym & Fitness",
  "Business",
  "Tools & Apps",
];

// Full interactive catalog shown on /projects after the white circle transition
export const allDemos = [
  {
    id: "aura-botanicals",
    title: "Aura Botanicals",
    category: "Beauty",
    year: "2026",
    tagline: "Editorial skincare & serum storefront",
    description:
      "Minimalist beauty e-commerce experience featuring ritual bundles, skin-type filtering, and an interactive slide-over shopping bag.",
    tags: ["Next.js", "GSAP", "Stripe", "Tailwind"],
    accent: "#d94f5c",
    surface: "#f5ece8",
    demoType: "beauty",
  },
  {
    id: "velvet-loom",
    title: "Velvet & Loom",
    category: "E-Commerce",
    year: "2026",
    tagline: "Streetwear drop & lookbook commerce",
    description:
      "High-contrast fashion storefront with live size selector, drop countdown, instant cart totals, and editorial product cards.",
    tags: ["Next.js", "TypeScript", "Cart API"],
    accent: "#17181b",
    surface: "#ebe9e4",
    demoType: "ecommerce",
  },
  {
    id: "ironpulse-gym",
    title: "IronPulse Athletics",
    category: "Gym & Fitness",
    year: "2026",
    tagline: "Performance gym & live class booking",
    description:
      "Bold athletic club site with interactive daily class booking, live spot counters, and monthly/annual membership calculator.",
    tags: ["Next.js", "GSAP", "Booking Engine"],
    accent: "#e5484d",
    surface: "#15161a",
    darkPreview: true,
    demoType: "gym",
  },
  {
    id: "waverip-mp3",
    title: "WaveRip MP3 Studio",
    category: "Tools & Apps",
    year: "2026",
    tagline: "High-bitrate MP3 audio extractor",
    description:
      "Clean utility web app that parses media URLs, lets users pick 128/256/320kbps MP3 or WAV, and tracks conversion progress.",
    tags: ["React", "Node.js", "FFmpeg"],
    accent: "#0ea5e9",
    surface: "#111827",
    darkPreview: true,
    demoType: "mp3",
  },
  {
    id: "clipvault-video",
    title: "ClipVault 4K Downloader",
    category: "Tools & Apps",
    year: "2026",
    tagline: "4K / 1080p MP4 & WebM media saver",
    description:
      "Fast multi-resolution video downloader UI with codec selection, resolution presets (720p / 1080p / 4K), and instant queue.",
    tags: ["Next.js", "Stream API", "FFmpeg"],
    accent: "#e5484d",
    surface: "#141418",
    darkPreview: true,
    demoType: "video",
  },
  {
    id: "kuro-studio",
    title: "Kuro Architecture",
    category: "Business",
    year: "2026",
    tagline: "Architectural practice & studio showcase",
    description:
      "Quiet luxury business website built for an architecture firm with spatial typography, project specs, and consultation booking.",
    tags: ["Next.js", "Lenis", "GSAP"],
    accent: "#b45309",
    surface: "#efede7",
    demoType: "business",
  },
  {
    id: "flowledger-saas",
    title: "FlowLedger Business Ops",
    category: "Business",
    year: "2026",
    tagline: "Real-time revenue & invoice workspace",
    description:
      "Modern B2B SaaS dashboard with live period toggles, revenue bar analytics, client invoice statuses, and instant export.",
    tags: ["Next.js", "PostgreSQL", "Charts"],
    accent: "#2563eb",
    surface: "#f1f5f9",
    demoType: "saas",
  },
  {
    id: "nori-matcha",
    title: "Nori Matcha Bar",
    category: "E-Commerce",
    year: "2026",
    tagline: "Ceremonial matcha & cafe online ordering",
    description:
      "Warm Kyoto-inspired cafe storefront with custom milk/sweetness modifiers and one-tap pickup order summary.",
    tags: ["React", "Next.js", "Stripe"],
    accent: "#2f6f4e",
    surface: "#eef2eb",
    demoType: "ecommerce",
  },
];

export const skills = [
  "Next.js",
  "React",
  "TypeScript",
  "GSAP",
  "Three.js",
  "Node.js",
  "PostgreSQL",
  "Tailwind CSS",
  "WebGL",
  "REST & GraphQL",
  "FFmpeg",
  "Figma",
];

export const services = [
  {
    num: "01",
    title: "Interactive Frontend",
    text: "Awwwards-grade interfaces with GSAP choreography, Lenis smooth scroll, and responsive 3D WebGL accents.",
    tools: "Next.js · React · GSAP · Three.js",
  },
  {
    num: "02",
    title: "Fullstack Systems",
    text: "End-to-end web apps, payment checkouts, authentication, media pipelines, and clean API architecture.",
    tools: "Node.js · PostgreSQL · Stripe · FFmpeg",
  },
  {
    num: "03",
    title: "E-Commerce & Business",
    text: "High-converting stores, gym & booking platforms, and custom business dashboards built for speed.",
    tools: "TypeScript · Tailwind · Vercel · Git",
  },
];

export const journey = [
  {
    year: "2025 — 2026",
    title: "Fullstack Developer · Yasuda.Dev",
    text: "Building custom Next.js storefronts, interactive 3D brand experiences, and fullstack web utilities for clients.",
  },
  {
    year: "2024",
    title: "Freelance Web & Motion Engineer",
    text: "Delivered e-commerce, fitness, and business websites with GSAP animations and fast mobile-first UX.",
  },
  {
    year: "2022 — 2023",
    title: "Core Web Engineering",
    text: "Mastered JavaScript, React, Node.js, relational databases, and modern UI engineering from scratch.",
  },
];
