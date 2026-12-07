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

export default function Home() {
  return (
    <>
      <LiquidIntro />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <ScrollEffects />
      <div className="top-fade" aria-hidden="true" />

      <main id="main">
        <header className="hero">
          <h1 className="sr-only">
            {profile.name}, {profile.role}
          </h1>
          <div className="stage">
            <HeroCard />
          </div>
          <p className="hero__meta">{profile.role}</p>
          <a className="hero__cue" href="#work">
            Scroll
            <ArrowDown />
          </a>
        </header>

        <div className="marquee" aria-hidden="true">
          <div>{[...skills, ...skills, ...skills].join("   ·   ")}</div>
        </div>

        <section id="about" className="block">
          <h2>About</h2>
          <p className="big reveal">{profile.about}</p>
        </section>

        <section className="block">
          <h2>What I do</h2>
          <div className="services">
            {services.map((s, i) => (
              <div key={s.title} className="reveal" style={{ transitionDelay: `${i * 100}ms` }}>
                <Spotlight>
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
            <h2>Selected work</h2>
            <div className="track">
              {projects.map((p, i) => (
                <article key={p.title} className="card">
                  <span className="index">0{i + 1}</span>
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                    <small>{p.tags}</small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="block">
          <h2>Skills</h2>
          <ul className="skills">
            {skills.map((s, i) => (
              <li key={s} className="reveal" style={{ transitionDelay: `${i * 70}ms` }}>
                {s}
              </li>
            ))}
          </ul>
        </section>

        <section className="block">
          <h2>Journey</h2>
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
          <h2 className="reveal">Get in touch</h2>
          <a className="button reveal" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <CopyEmail email={profile.email} />
          <p className="reveal">
            {profile.links.map((l) => (
              <a key={l.label} href={l.url} target="_blank" rel="noreferrer">
                {l.label}
              </a>
            ))}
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
