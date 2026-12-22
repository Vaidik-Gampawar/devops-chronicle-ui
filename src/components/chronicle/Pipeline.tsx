import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Box,
  Check,
  Cloud,
  GitBranch,
  Play,
  RotateCcw,
  Terminal,
} from "lucide-react";
const steps = [
  {
    name: "Source",
    command: "git push origin main",
    detail: "Changes committed. Let’s build something.",
    icon: GitBranch,
  },
  {
    name: "Build",
    command: "docker build -t chronicle .",
    detail: "Packaging ideas into something that runs.",
    icon: Box,
  },
  {
    name: "Test",
    command: "npm run test",
    detail: "A little confidence before the big moment.",
    icon: Terminal,
  },
  {
    name: "Deploy",
    command: "kubectl apply -f deployment.yaml",
    detail: "From localhost to the world. Shipped.",
    icon: Cloud,
  },
];
export default function Pipeline() {
  const [selected, setSelected] = useState(3);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(4);
  const timer = useRef<ReturnType<typeof setInterval>>();
  useEffect(() => () => clearInterval(timer.current), []);
  function run() {
    clearInterval(timer.current);
    setRunning(true);
    setCompleted(0);
    setSelected(0);
    let current = 0;
    timer.current = setInterval(() => {
      current += 1;
      setCompleted(current);
      setSelected(Math.min(current, 3));
      if (current === 4) {
        clearInterval(timer.current);
        setRunning(false);
      }
    }, 850);
  }
  const ActiveIcon = steps[selected].icon;
  return (
    <div className="pipeline-window">
      <div className="window-top">
        <span className="window-dots">
          <i />
          <i />
          <i />
        </span>
        <span>~/devops-chronicle</span>
        <span className="window-branch">
          <GitBranch size={12} /> main
        </span>
      </div>
      <div className="pipeline-canvas">
        <div className="canvas-caption">
          <span>
            <span className="status-dot" /> THE LEARNING PIPELINE
          </span>
          <span>01 — 04</span>
        </div>
        <div className="pipeline-orbit orbit-one" />
        <div className="pipeline-orbit orbit-two" />
        <div className="pipeline-core">
          <div className="core-halo" />
          <div className="core-icon">
            <ActiveIcon size={43} strokeWidth={1.3} />
          </div>
          <div className="core-label">
            {running
              ? "BUILD IN PROGRESS"
              : completed === 4
                ? "IDEAS INTO INFRASTRUCTURE"
                : "EXPLORE THE PIPELINE"}
          </div>
        </div>
        <span className="diagram-note note-left">
          learn
          <br />
          by doing.
        </span>
        <span className="diagram-note note-right">
          one commit
          <br />
          at a time.
        </span>
        <div className="pipeline-nodes">
          {steps.map((step, index) => (
            <button
              key={step.name}
              className={`pipeline-node ${selected === index ? "selected" : ""} ${index < completed ? "complete" : ""}`}
              onClick={() => setSelected(index)}
              aria-pressed={selected === index}
            >
              <span className="node-icon">
                <step.icon size={19} />
                {index < completed && (
                  <i>
                    <Check size={8} />
                  </i>
                )}
              </span>
              <span>{step.name}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="pipeline-console">
        <div>
          <span className="console-prompt">❯</span>{" "}
          <code>{steps[selected].command}</code>
          <span className="terminal-cursor" />
        </div>
        <p>
          <Check size={13} /> {steps[selected].detail}
        </p>
      </div>
      <div className="pipeline-bottom">
        <span className="mono">
          <span className="status-dot" />{" "}
          {running ? "Running demo pipeline…" : "Interactive pipeline demo"}
        </span>
        <button onClick={run} disabled={running}>
          {running ? (
            <RotateCcw className="animate-spin" size={12} />
          ) : (
            <Play size={12} />
          )}{" "}
          {running ? "Running" : "Run pipeline"}
          <ArrowUpRight size={12} />
        </button>
      </div>
    </div>
  );
}
