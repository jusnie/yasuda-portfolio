import Link from "next/link";
import HeroCard from "../components/HeroCard";
import LiquidIntro from "../components/LiquidIntro";
import ScrollEffects from "../components/ScrollEffects";
import CopyEmail from "../components/CopyEmail";
import Spotlight from "../components/Spotlight";
import { profile, projects, skills, services, journey } from "./data";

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

const KatanaMark = () => (
  <svg viewBox="0 0 240 240" fill="none" width="20" height="20" aria-hidden="true">
    <polygon points="36,36 86,36 124,104 98,136" fill="#f7f5ef" />
    <polygon points="154,36 204,36 142,134 118,98" fill="#f7f5ef" />
    <polygon points="154,36 174,36 144,84 132,68" fill="#e5484d" />
    <polygon points="100,144 140,118 140,192 120,210 100,192" fill="#f7f5ef" />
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

      {/* Expanding paper-white circle portal overlay for smooth transition to /projects */}
      <div className="portal-veil" id="portalVeil" aria-hidden="true" />

      {/* Sleek floating glass nav bar */}
      <nav className="topnav" aria-label="Primary">
        <a className="topnav__brand" href="#main">
          <KatanaMark />
          <span>
            Yasuda<span className="dot">.</span>Dev
          </span>
        </a>
        <div className="topnav__links">
          <a href="#about">About</a>
          <a href="#work">Work</a>
          <Link href="/projects" className="topnav__demos">
            Demos <span aria-hidden="true">↗</span>
          </Link>
          <a href="#contact">Contact</a>
        </div>
      </nav>

      <main id="main">
        <header className="hero">
          <h1 className="sr-only">
            {profile.name}, {profile.role}
          </h1>
          <div className="stage">
            <HeroCard />
          </div>
          <p className="hero__meta">
            {profile.name} <span /> {profile.role}
          </p>
          <a className="hero__cue" href="#work">
            Scroll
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
                <span className="eyebrow">03 // FEATURED WORK</span>
                <h2>Selected projects</h2>
              </div>
              <p className="work-hint">Scroll past 04 into the white circle for all live demos →</p>
            </div>

            <div className="track">
              {projects.map((p, i) => (
                <article key={p.id} className="card">
                  <div className="card__preview" style={{ background: p.bg }}>
                    <div className="card__preview-top">
                      <span className="card__cat" style={{ color: p.accent }}>
                        {p.category}
                      </span>
                      <span className="card__metric">{p.metric}</span>
                    </div>
                    <div className="card__mock">
                      <div className="card__mock-bar">
                        <i />
                        <i />
                        <i />
                      </div>
                      <div className="card__mock-hero" style={{ borderColor: p.accent }}>
                        <span>{p.title}</span>
                      </div>
                    </div>
                  </div>

                  <div className="card__body">
                    <div className="card__meta">
                      <span className="index">0{i + 1}</span>
                      <span className="index">{p.year}</span>
                    </div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                    <small>{p.tags}</small>
                  </div>
                </article>
              ))}

              {/* 5th slot: White Circle Portal — bumping into it on scroll expands to /projects */}
              <div className="portal-slot" id="portalSlot">
                <button
                  type="button"
                  className="portal-orb"
                  id="portalOrb"
                  aria-label="Enter all projects and live demos"
                >
                  <span className="portal-orb__eyebrow">ALL DEMOS · 08</span>
                  <strong className="portal-orb__title">
                    Explore<br />Projects
                  </strong>
                  <span className="portal-orb__hint">Keep scrolling or tap ↗</span>
                </button>
              </div>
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
