import { motion } from "framer-motion";
import { Github, Twitter, Linkedin, Mail, Terminal, Container, Cloud, GitBranch, Server, Monitor } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const skills = [
  { name: "Linux", icon: Terminal, level: 75 },
  { name: "Docker", icon: Container, level: 65 },
  { name: "AWS", icon: Cloud, level: 55 },
  { name: "CI/CD", icon: GitBranch, level: 60 },
  { name: "Nginx", icon: Server, level: 50 },
  { name: "Monitoring", icon: Monitor, level: 45 },
];

const timeline = [
  { date: "Feb 2026", title: "Started DevOps Journey", description: "Began learning Linux fundamentals and bash scripting." },
  { date: "Jan 2026", title: "Docker & Containers", description: "Dove into containerization, building Dockerfiles and Docker Compose stacks." },
  { date: "Dec 2025", title: "Cloud & AWS", description: "Explored EC2, S3, IAM, and deployed my first cloud application." },
  { date: "Nov 2025", title: "CI/CD Pipelines", description: "Set up automated build and deployment pipelines with GitHub Actions." },
  { date: "Oct 2025", title: "Kubernetes Basics", description: "Started learning K8s — pods, services, deployments, and Helm." },
  { date: "Sep 2025", title: "Monitoring & Logging", description: "Implemented Prometheus + Grafana monitoring for practice projects." },
];

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        {/* Profile */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col md:flex-row gap-8 items-start mb-16"
        >
          <div className="flex-shrink-0">
            <div className="h-40 w-40 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Terminal className="h-16 w-16 text-primary-foreground" />
            </div>
          </div>
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">DevOps Learner</h1>
            <p className="text-primary font-medium mb-4">Aspiring DevOps Engineer</p>
            <p className="text-muted-foreground leading-relaxed max-w-2xl mb-6">
              Hi! I'm a passionate developer transitioning into DevOps. This blog documents my daily learning journey — from Linux basics to Kubernetes orchestration. I believe in learning in public and sharing knowledge along the way.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Github, label: "GitHub" },
                { icon: Twitter, label: "Twitter" },
                { icon: Linkedin, label: "LinkedIn" },
                { icon: Mail, label: "Email" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-muted-foreground transition-colors"
                  title={label}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Skills */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Skills</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {skills.map((skill, i) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <skill.icon className="h-5 w-5 text-primary" />
                  <span className="font-medium">{skill.name}</span>
                  <span className="ml-auto text-sm text-muted-foreground">{skill.level}%</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    initial={{ width: 0 }}
                    whileInView={{ width: `${skill.level}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Timeline */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-8">My Journey</h2>
          <div className="space-y-6 max-w-2xl mx-auto">
            {timeline.map((item, i) => (
              <motion.div
                key={item.date}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="relative pl-8 border-l-2 border-border"
              >
                <div className="absolute left-[-5px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
                <span className="text-xs font-medium text-primary">{item.date}</span>
                <h3 className="font-semibold mt-1 mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      <Footer />
    </div>
  );
};

export default About;
