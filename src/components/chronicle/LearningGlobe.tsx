import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import createGlobe from "cobe";
import { ArrowLeft, ArrowRight, Globe2, Layers } from "lucide-react";
const lenses = [
  {
    id: "cloud",
    name: "CLOUD NATIVE",
    detail: "Containers, clusters, and the infrastructure that connects them.",
  },
  {
    id: "automation",
    name: "AUTOMATION",
    detail:
      "Turning repeatable steps into reliable, version-controlled pipelines.",
  },
];
export default function LearningGlobe() {
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== "light";
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const rotation = useRef(0.5);
  const dragging = useRef<number | null>(null);
  const visible = useRef(true);
  const [active, setActive] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    if (!canvas.current || !frame.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFallback(true);
      return;
    }
    setFallback(false);
    const element = frame.current;
    let width = element.clientWidth;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    let globe: ReturnType<typeof createGlobe> | undefined;
    const updateVisibility = () =>
      globe?.toggle(visible.current && !document.hidden);
    const resize = new ResizeObserver(() => {
      width = element.clientWidth;
    });
    resize.observe(element);
    const intersection = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      updateVisibility();
    });
    intersection.observe(element);
    document.addEventListener("visibilitychange", updateVisibility);
    try {
      globe = createGlobe(canvas.current, {
        devicePixelRatio: pixelRatio,
        width: width * pixelRatio,
        height: width * pixelRatio,
        phi: rotation.current,
        theta: 0.25,
        dark: dark ? 1 : 0,
        diffuse: 1.2,
        mapSamples: 18000,
        mapBrightness: dark ? 4 : 6,
        baseColor: dark ? [0.16, 0.28, 0.25] : [1, 1, 1],
        markerColor: dark ? [0.34, 0.9, 0.67] : [0.09, 0.38, 0.32],
        glowColor: dark ? [0.035, 0.06, 0.055] : [0.965, 0.953, 0.914],
        markers: [
          { location: [19.07, 72.87], size: 0.065 },
          { location: [50.11, 8.68], size: 0.045 },
          { location: [37.77, -122.42], size: 0.045 },
        ],
        onRender(state) {
          if (visible.current && !document.hidden && dragging.current === null)
            rotation.current += 0.002;
          state.phi = rotation.current;
          state.width = width * pixelRatio;
          state.height = width * pixelRatio;
        },
      });
      updateVisibility();
    } catch {
      setFallback(true);
    }
    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
      globe?.destroy();
      resize.disconnect();
      intersection.disconnect();
    };
  }, [dark]);
  return (
    <section className="globe-panel" aria-label="Interactive learning globe">
      <div className="globe-heading">
        <span>
          <Globe2 size={16} /> THE LEARNING FOOTPRINT
        </span>
        <span className="globe-hint">
          {isDragging ? "SPINNING" : "DRAG TO SPIN"}
        </span>
      </div>
      <div
        className="globe-viewport"
        ref={frame}
        onPointerDown={(event) => {
          dragging.current = event.clientX;
          setIsDragging(true);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (dragging.current !== null) {
            rotation.current += (event.clientX - dragging.current) / 160;
            dragging.current = event.clientX;
          }
        }}
        onPointerUp={() => {
          dragging.current = null;
          setIsDragging(false);
        }}
        onPointerCancel={() => {
          dragging.current = null;
          setIsDragging(false);
        }}
      >
        <canvas
          ref={canvas}
          className={fallback ? "globe-canvas hidden" : "globe-canvas"}
          aria-hidden="true"
        />
        {fallback && (
          <svg
            className="globe-static"
            viewBox="0 0 300 300"
            aria-hidden="true"
          >
            <circle cx="150" cy="150" r="125" />
            <ellipse cx="150" cy="150" rx="125" ry="48" />
            <ellipse cx="150" cy="150" rx="48" ry="125" />
            <ellipse cx="150" cy="150" rx="93" ry="125" />
            <path d="M25 150h250M43 85h214M43 215h214" />
            <circle className="globe-marker" cx="184" cy="99" r="7" />
          </svg>
        )}
        <div className="globe-coordinate">
          LOCALHOST → THE CLOUD
          <br />
          IDEAS WITHOUT BORDERS
        </div>
        <div className="globe-arrows">
          <button
            onClick={() => {
              rotation.current -= 0.5;
            }}
            aria-label="Rotate globe left"
            disabled={fallback}
          >
            <ArrowLeft size={14} />
          </button>
          <button
            onClick={() => {
              rotation.current += 0.5;
            }}
            aria-label="Rotate globe right"
            disabled={fallback}
          >
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
      <div className="globe-details">
        <div className="globe-tabs" role="group" aria-label="Learning focus">
          {lenses.map((lens, index) => (
            <button
              key={lens.id}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
              className={active === index ? "active" : ""}
            >
              {lens.name}
              <span> / {String(index + 1).padStart(2, "0")}</span>
            </button>
          ))}
        </div>
        <p aria-live="polite">
          <Layers size={15} />
          <span>{lenses[active].detail}</span>
        </p>
      </div>
    </section>
  );
}
