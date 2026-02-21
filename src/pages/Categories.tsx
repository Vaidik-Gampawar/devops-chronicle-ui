import { motion } from "framer-motion";
import { Terminal, Container, Cpu, Cloud, GitBranch, Monitor, FolderKanban, BookOpen } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CategoryCard from "@/components/blog/CategoryCard";

const categories = [
  { title: "Linux", description: "System administration, shell scripting, file management, and server configuration.", icon: Terminal, count: 12 },
  { title: "Docker", description: "Containerization, Dockerfile creation, Docker Compose, and image management.", icon: Container, count: 8 },
  { title: "Kubernetes", description: "Container orchestration, pods, services, deployments, and Helm charts.", icon: Cpu, count: 6 },
  { title: "AWS / Cloud", description: "EC2, S3, Lambda, CloudFormation, and cloud architecture patterns.", icon: Cloud, count: 10 },
  { title: "CI/CD", description: "GitHub Actions, Jenkins, automated testing, and deployment pipelines.", icon: GitBranch, count: 5 },
  { title: "Monitoring & Logging", description: "Prometheus, Grafana, ELK Stack, and observability best practices.", icon: Monitor, count: 4 },
  { title: "DevOps Projects", description: "Hands-on projects and real-world implementations to practice skills.", icon: FolderKanban, count: 3 },
  { title: "Daily Learning Logs", description: "Day-by-day documentation of what I learned and key takeaways.", icon: BookOpen, count: 15 },
];

const Categories = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Categories</h1>
          <p className="text-muted-foreground mb-10">Explore topics across the DevOps ecosystem</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {categories.map((cat, i) => (
            <CategoryCard key={cat.title} {...cat} index={i} />
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Categories;
