import { motion } from "framer-motion";
import { Calendar, Clock, User, ArrowLeft, Share2, Twitter, Linkedin, Link as LinkIcon, Bookmark } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CodeBlock from "@/components/blog/CodeBlock";
import PostCard from "@/components/blog/PostCard";
import heroBg from "@/assets/hero-bg.jpg";

const relatedPosts = [
  { title: "Docker Networking Deep Dive", description: "Explore bridge, host, and overlay networks.", category: "Docker", date: "Feb 15, 2026", readTime: "6 min" },
  { title: "Kubernetes Pods Explained", description: "Understanding the smallest deployable units.", category: "Kubernetes", date: "Feb 18, 2026", readTime: "8 min" },
  { title: "Terraform: IaC Basics", description: "Provision infrastructure declaratively.", category: "AWS / Cloud", date: "Feb 8, 2026", readTime: "7 min" },
];

const SinglePost = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <article className="container mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          {/* Back link */}
          <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8 transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Blog
          </Link>

          {/* Header */}
          <div className="max-w-3xl mx-auto">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary mb-4">
              CI/CD
            </span>
            <h1 className="text-3xl md:text-5xl font-extrabold mb-6 leading-tight">
              Setting Up a Complete CI/CD Pipeline with GitHub Actions and Docker
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
              <span className="flex items-center gap-1.5"><User className="h-4 w-4" /> DevOps Learner</span>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> Feb 20, 2026</span>
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" /> 12 min read</span>
            </div>
          </div>

          {/* Featured Image */}
          <div className="max-w-4xl mx-auto mb-12 rounded-xl overflow-hidden">
            <img src={heroBg} alt="CI/CD Pipeline" className="w-full aspect-video object-cover" />
          </div>

          {/* Content */}
          <div className="max-w-3xl mx-auto prose-custom">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              Continuous Integration and Continuous Deployment (CI/CD) is a cornerstone of modern DevOps practices. In this guide, we'll set up a complete pipeline using GitHub Actions and Docker to automate building, testing, and deploying our application.
            </p>

            <h2 className="text-2xl font-bold mt-10 mb-4">Prerequisites</h2>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-6">
              <li>A GitHub repository with your application code</li>
              <li>Docker installed locally for testing</li>
              <li>Basic understanding of YAML syntax</li>
              <li>An AWS account (for deployment)</li>
            </ul>

            <h2 className="text-2xl font-bold mt-10 mb-4">Step 1: Create the Dockerfile</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              First, let's create a Dockerfile in the root of our project. This defines how our application will be containerized.
            </p>

            <CodeBlock
              language="dockerfile"
              code={`FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`}
            />

            <h2 className="text-2xl font-bold mt-10 mb-4">Step 2: GitHub Actions Workflow</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Create a <code className="px-1.5 py-0.5 rounded bg-code text-code-foreground text-sm font-mono">.github/workflows/deploy.yml</code> file to define our CI/CD pipeline.
            </p>

            <CodeBlock
              language="yaml"
              code={`name: CI/CD Pipeline
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build Docker image
        run: docker build -t myapp:latest .
      - name: Run tests
        run: docker run myapp:latest npm test
      - name: Deploy to production
        if: github.ref == 'refs/heads/main'
        run: echo "Deploying to production..."`}
            />

            <h2 className="text-2xl font-bold mt-10 mb-4">Step 3: Testing the Pipeline</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Push your changes to GitHub and watch the Actions tab. You should see the workflow running through each step automatically.
            </p>

            <blockquote className="border-l-4 border-primary pl-4 my-6 italic text-muted-foreground">
              "The goal of CI/CD is to reduce the feedback loop between writing code and seeing it in production. Every commit should be deployable."
            </blockquote>

            <h2 className="text-2xl font-bold mt-10 mb-4">Conclusion</h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              With this setup, every push to your main branch will automatically build a Docker image, run tests, and deploy to production. This is just the beginning—you can extend this pipeline with security scanning, staging environments, and more.
            </p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mt-10 pt-6 border-t border-border">
              {["github-actions", "docker", "ci-cd", "devops", "automation"].map((tag) => (
                <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                  #{tag}
                </span>
              ))}
            </div>

            {/* Share */}
            <div className="flex items-center gap-3 mt-6 pt-6 border-t border-border">
              <span className="text-sm font-medium">Share this post:</span>
              {[Twitter, Linkedin, LinkIcon, Bookmark].map((Icon, i) => (
                <button
                  key={i}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted hover:bg-primary hover:text-primary-foreground text-muted-foreground transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </article>

      {/* Related Posts */}
      <section className="container mx-auto px-4 py-16 border-t border-border">
        <h2 className="text-2xl font-bold mb-8">Related Posts</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {relatedPosts.map((post) => (
            <PostCard key={post.title} {...post} />
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default SinglePost;
