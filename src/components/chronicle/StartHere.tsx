import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import startingPoints from "../../../shared/start-here.json";

export default function StartHere() {
  return (
    <section className="start-here shell" aria-labelledby="start-here-title">
      <div className="start-here-heading">
        <div>
          <span className="eyebrow">NEW AROUND HERE?</span>
          <h2 id="start-here-title">Start with one small step<span className="lime">.</span></h2>
          <p>Pick a starting point. Open a note. Try something out.</p>
        </div>
        <Link to="/roadmap" className="text-link">See the full roadmap <ArrowUpRight size={16} /></Link>
      </div>
      <ol className="starting-points">
        {startingPoints.map((point, index) => (
          <li key={point.url}>
            <Link to={point.url}>
              <div className="starting-point-label mono"><span>0{index + 1} / {point.label}</span><ArrowUpRight size={18} /></div>
              <h3>{point.title}</h3>
              <p>{point.description}</p>
              <span className="starting-point-action">Explore the notes <span aria-hidden="true">↗</span></span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
