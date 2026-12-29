import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  Database,
  Server,
} from "lucide-react";
import { Link } from "react-router-dom";

const layers = [
  {
    icon: Braces,
    name: "React + TypeScript",
    label: "01 / INTERFACE",
    detail: "Journal, reader & publishing workspace",
  },
  {
    icon: Server,
    name: "Express API",
    label: "02 / APPLICATION",
    detail: "Content, authentication & sharing",
  },
  {
    icon: Database,
    name: "MongoDB Atlas",
    label: "03 / PERSISTENCE",
    detail: "Articles, categories & profile",
  },
];

export default function ProjectShowcase() {
  return (
    <section className="project-showcase" aria-labelledby="showcase-title">
      <div className="showcase-heading">
        <div>
          <span className="eyebrow">
            <span className="status-dot" /> LIVE PROJECT / OPEN SOURCE
          </span>
          <h2 id="showcase-title">The journal is a build, too.</h2>
          <p>
            CommitYard brings the interface, API, and database together in one
            place. Explore the system behind the field notes.
          </p>
        </div>
        <a
          className="button button-outline"
          href="https://github.com/Vaidik-Gampawar/devops-chronicle-ui"
          target="_blank"
          rel="noreferrer"
        >
          Explore the source <ArrowUpRight size={16} />
        </a>
      </div>
      <div className="project-tech" aria-label="Project stack">
        {["React", "TypeScript", "Express", "MongoDB", "Vercel"].map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <figure className="system-map">
        <figcaption className="mono">
          THE SYSTEM / THREE CONNECTED LAYERS <span>REQUEST → RESPONSE</span>
        </figcaption>
        <ol>
          {layers.map(({ icon: Icon, name, label, detail }) => (
            <li key={name}>
              <span className="mono">{label}</span>
              <Icon size={24} strokeWidth={1.4} aria-hidden="true" />
              <h3>{name}</h3>
              <p>{detail}</p>
              <ArrowRight
                className="system-connector"
                size={20}
                aria-hidden="true"
              />
            </li>
          ))}
        </ol>
        <p className="system-map-note">
          The browser requests published content through the API. The API reads
          and writes to MongoDB Atlas.
        </p>
      </figure>
      <div className="project-captures">
        {[
          {
            src: "desktop",
            label: "01 / DARK THEME",
            alt: "CommitYard home page with charcoal surfaces and mint accents",
          },
          {
            src: "light",
            label: "02 / LIGHT THEME",
            alt: "CommitYard home page with paper surfaces and forest green accents",
          },
        ].map(({ src, label, alt }) => (
          <figure key={src}>
            <div className="capture-chrome">
              <span aria-hidden="true">● ● ●</span>
              <span>commityard / home</span>
            </div>
            <img
              src={`/images/project/commityard-${src}.webp`}
              alt={alt}
              width="1000"
              height="563"
              loading="lazy"
              decoding="async"
            />
            <figcaption className="mono">{label}</figcaption>
          </figure>
        ))}
      </div>
      <Link className="text-link" to="/documentation">
        Read about the project <ArrowUpRight size={15} />
      </Link>
    </section>
  );
}
