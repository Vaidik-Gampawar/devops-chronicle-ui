import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  GitBranch,
  Layers,
  Terminal,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@radix-ui/react-tabs";
const paths = [
  {
    id: "foundations",
    label: "01 / FOUNDATIONS",
    icon: Terminal,
    title: "Get comfortable under the hood.",
    description:
      "Start where every good debugging session eventually ends up: the fundamentals.",
    steps: [
      {
        name: "Linux & the shell",
        query: "Linux",
        detail: "Navigate the system. Make the terminal feel like home.",
      },
      {
        name: "Networking",
        query: "network",
        detail: "Follow the request, from DNS to the process listening.",
      },
      {
        name: "Bash & automation",
        query: "bash",
        detail: "Turn the steps you keep repeating into a script.",
      },
    ],
  },
  {
    id: "containers",
    label: "02 / CONTAINERS",
    icon: Layers,
    title: "From a process to a whole cluster.",
    description:
      "Package it, run it, then explore what happens when one container becomes many.",
    steps: [
      {
        name: "Docker fundamentals",
        query: "Docker",
        detail: "Images, containers, volumes, and the world beyond localhost.",
      },
      {
        name: "Kubernetes",
        query: "Kubernetes",
        detail: "Pods, services, and the moving parts inside a cluster.",
      },
      {
        name: "Observability",
        query: "monitoring",
        detail: "Understand what your system is trying to tell you.",
      },
    ],
  },
  {
    id: "delivery",
    label: "03 / DELIVERY",
    icon: GitBranch,
    title: "Make the next deploy repeatable.",
    description:
      "Connect the code to the cloud, with fewer manual steps and a clearer trail.",
    steps: [
      {
        name: "Git & collaboration",
        query: "git",
        detail: "Small commits. Clear history. Changes you can reason about.",
      },
      {
        name: "CI/CD pipelines",
        query: "CI/CD",
        detail: "Build, test, and ship through a version-controlled workflow.",
      },
      {
        name: "Infrastructure as code",
        query: "Terraform",
        detail: "Describe the infrastructure. Review it. Reproduce it.",
      },
    ],
  },
];
export default function LearningPaths() {
  return (
    <section className="paths-section shell" aria-labelledby="paths-title">
      <div className="ruled-heading">
        <span className="section-number">→</span>
        <span>A LITTLE DIRECTION / PICK A THREAD</span>
        <i />
      </div>
      <div className="paths-board">
        <header className="paths-intro">
          <span className="path-sticker mono">
            <Compass size={14} /> FOLLOW YOUR CURIOSITY
          </span>
          <h2 id="paths-title">
            BIG FIELD.
            <br />
            SMALL NEXT STEP.
          </h2>
          <p>
            You don’t need to learn it all at once. Pick a starting point and
            explore the notes along the way.
          </p>
          <Link to="/blog" className="text-link">
            OR BROWSE EVERYTHING <ArrowUpRight size={15} />
          </Link>
          <Link to="/roadmap" className="text-link">
            YOUR LEARNING ROADMAP <ArrowUpRight size={15} />
          </Link>
        </header>
        <Tabs defaultValue="foundations" className="path-tabs">
          <TabsList
            className="path-tabs-list"
            aria-label="Choose a learning path"
          >
            {paths.map((path) => (
              <TabsTrigger className="path-tab" key={path.id} value={path.id}>
                {path.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {paths.map((path) => (
            <TabsContent key={path.id} value={path.id} className="path-panel">
              <div className="path-panel-title">
                <path.icon size={24} />
                <div>
                  <h3>{path.title}</h3>
                  <p>{path.description}</p>
                </div>
              </div>
              <ol className="path-steps">
                {path.steps.map((step, index) => (
                  <li key={step.query}>
                    <Link to={`/blog?q=${encodeURIComponent(step.query)}`}>
                      <span className="path-step-number mono">
                        0{index + 1}
                      </span>
                      <span>
                        <strong>{step.name}</strong>
                        <small>{step.detail}</small>
                      </span>
                      <ArrowRight size={18} />
                    </Link>
                  </li>
                ))}
              </ol>
              <span className="path-footnote mono">
                A SUGGESTED ROUTE, NOT A RACE.
              </span>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
