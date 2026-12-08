import Link from "next/link";
import HeroCard from "../components/HeroCard";
import LiquidIntro from "../components/LiquidIntro";
import EdgeLiquidTransition from "../components/EdgeLiquidTransition";
import AnimeHand3D from "../components/AnimeHand3D";
import ScrollEffects from "../components/ScrollEffects";
import CopyEmail from "../components/CopyEmail";
import Spotlight from "../components/Spotlight";
import PhClock from "../components/PhClock";
import { profile, categoryCards, skills, services, journey } from "./data";

const ArrowUp = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 19V5M6 11l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowDown = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 5v14M6 13l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export default function Home() {
  return (
    <>
      <LiquidIntro />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <ScrollEffects />
      <div className="top-fade" aria-hidden="true" />

      {/* Pure GPU WebGL watery liquid triangle + articulated 3D cel-shaded anime hand pull */}
      <EdgeLiquidTransition />
      <AnimeHand3D />

      <main id="main">
        <header className="hero">
          <h1 className="sr-only">
            {profile.name}, {profile.role}
          </h1>
          <div className="stage">
            <HeroCard />
          </div>
          <PhClock />
          <a className="hero__cue" href="#work">
            <span>Scroll</span>
            <ArrowDown />
          </a>
        </header>

        <div className="marquee" aria-hidden="true">
          <div className="marquee__track">
            <span>{[...skills, ...skills].join("   ·   ")}</span>
            <span>{[...skills, ...skills].join("   ·   ")}</span>
          </div>
        </div>

        <section id="about" className="block">
          <span className="eyebrow reveal">01 // ABOUT</span>
          <h2 className="reveal">Engineering with taste &amp; motion.</h2>
          <p className="big reveal">{profile.about}</p>
        </section>

        <section className="block">
          <span className="eyebrow reveal">02 // CAPABILITIES</span>
          <h2 className="reveal">What I build</h2>
          <div className="services">
            {services.map((s, i) => (
              <div key={s.title} className="reveal" style={{ transitionDelay: `${i * 80}ms` }}>
                <Spotlight>
                  <span className="spot__num">{s.num}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <small>{s.tools}</small>
                </Spotlight>
              </div>
            ))}
          </div>
        </section>

        <section id="work" className="horizontal">
          <div className="sticky">
            <div className="work-head">
              <div>
                <span className="eyebrow">03 // FEATURED CATEGORIES</span>
                <h2>Selected disciplines</h2>
              </div>
              <p className="work-hint">Keep scrolling past Graphic Design to pull in all live demos →</p>
            </div>

            <div className="track">
              {categoryCards.map((c) => {
                const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
                return (
                  <article key={c.id} className="cat-card">
                    <video
                      className="cat-card__video"
                      src={`${base}${c.video}`}
                      poster={`${base}${c.poster}`}
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                    />
                    {/* Full-card translucent glass cover reflection */}
                    <div className="cat-card__glass-cover" aria-hidden="true" />
                    {/* Progressive bottom frosted-glass blur */}
                    <div className="cat-card__blur" aria-hidden="true" />
                    <div className="cat-card__tint" aria-hidden="true" />

                    {/* Small centered Yasuda.Dev wordmark at top middle (no border/pill) */}
                    <div className="cat-card__top">
                      <span className="cat-card__brand">
                        Yasuda<i>.</i>Dev
                      </span>
                    </div>

                    {/* Bottom-left category title + description (no dots, no button) */}
                    <div className="cat-card__info">
                      <h3>{c.title}</h3>
                      <p>{c.desc}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="block">
          <span className="eyebrow reveal">04 // STACK</span>
          <h2 className="reveal">Technologies</h2>
          <ul className="skills">
            {skills.map((s, i) => (
              <li key={s} className="reveal" style={{ transitionDelay: `${i * 45}ms` }}>
                {s}
              </li>
            ))}
          </ul>
        </section>

        <section className="block">
          <span className="eyebrow reveal">05 // JOURNEY</span>
          <h2 className="reveal">Experience</h2>
          <ol className="timeline">
            {journey.map((j) => (
              <li key={j.title} className="reveal">
                <small>{j.year}</small>
                <h3>{j.title}</h3>
                <p>{j.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" className="block contact">
          <span className="eyebrow reveal">06 // CONTACT</span>
          <h2 className="reveal">Let&apos;s build something sharp.</h2>
          <a className="button reveal" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <CopyEmail email={profile.email} />
          <p className="reveal">
            {profile.links.map((l) =>
              l.url.startsWith("/") ? (
                <Link key={l.label} href={l.url}>
                  {l.label} ↗
                </Link>
              ) : (
                <a key={l.label} href={l.url} target="_blank" rel="noreferrer">
                  {l.label}
                </a>
              )
            )}
          </p>
        </section>
      </main>

      <footer>
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span aria-hidden="true">·</span>
        <span>{profile.role}</span>
      </footer>

      <button type="button" className="to-top" aria-label="Back to top">
        <ArrowUp />
      </button>
    </>
  );
}
