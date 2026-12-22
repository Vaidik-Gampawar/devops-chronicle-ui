import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Terminal, Shield, Cpu, Zap, Globe, BookOpen, Code2, Rocket } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const Documentation = () => {
  return (
    <div className="min-h-screen bg-background relative selection:bg-frost-500/30">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="container mx-auto px-4 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-frost-500/10 text-frost-500 text-[10px] font-mono font-bold uppercase tracking-[0.3em] mb-12 border border-frost-500/20 rounded-full">
              <BookOpen className="h-3 w-3" />
              <span>System_Documentation_v1.0</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-bold font-heading text-frost-100 mb-10 tracking-tighter">
              Project <span className="text-frost-500">Genesis</span>
            </h1>
            <p className="text-xl text-frost-300 max-w-2xl mx-auto leading-relaxed font-light">
              Unpacking the "Why" behind DevOps Chronicle: A digital laboratory for modern infrastructure and continuous learning.
            </p>
          </motion.div>
        </div>
        
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-64 bg-frost-500/5 blur-[120px] -z-10" />
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 py-20 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-6xl mx-auto">
          
          {/* Section: The Mission */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="frost-card p-10 rounded-3xl group transition-all duration-500 hover:border-frost-500/30"
          >
            <div className="h-12 w-12 flex items-center justify-center bg-frost-500/10 text-frost-500 rounded-xl mb-8 group-hover:bg-frost-500 group-hover:text-arctic-dark transition-all">
              <Shield className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-bold text-frost-100 mb-6 font-heading uppercase tracking-tight">The Mission</h2>
            <p className="text-frost-300 leading-relaxed font-light mb-6">
              DevOps Chronicle was established as a living repository of knowledge. In an industry defined by rapid abstraction and complex tooling, this platform serves as a beacon for clarity—documenting the raw, unedited journey of building and maintaining distributed systems.
            </p>
            <ul className="space-y-4 text-sm font-mono text-frost-400">
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 bg-frost-500 rounded-full" />
                DEMISTIFYING_CLOUD_NATIVE
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 bg-frost-500 rounded-full" />
                SRE_BEST_PRACTICES
              </li>
              <li className="flex items-center gap-3">
                <span className="h-1 w-1 bg-frost-500 rounded-full" />
                CONTINUOUS_LEARNING_LOOPS
              </li>
            </ul>
          </motion.div>

          {/* Section: The Architecture */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="frost-card p-10 rounded-3xl group transition-all duration-500 hover:border-frost-500/30"
          >
            <div className="h-12 w-12 flex items-center justify-center bg-frost-500/10 text-frost-500 rounded-xl mb-8 group-hover:bg-frost-500 group-hover:text-arctic-dark transition-all">
              <Code2 className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-bold text-frost-100 mb-6 font-heading uppercase tracking-tight">The Stack</h2>
            <p className="text-frost-300 leading-relaxed font-light mb-6">
              Built with performance and aesthetics in mind. The platform utilizes a TypeScript-first architecture, leveraging React for its dynamic interface and a specialized Node.js backend for high-speed data delivery.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-mono font-bold text-frost-500 uppercase mb-2">Frontend</h4>
                <p className="text-xs text-frost-200">React + Vite + Tailwind</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-mono font-bold text-frost-500 uppercase mb-2">Backend</h4>
                <p className="text-xs text-frost-200">Node.js + Express</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-mono font-bold text-frost-500 uppercase mb-2">Styling</h4>
                <p className="text-xs text-frost-200">Chronicle Terminal Design</p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                <h4 className="text-[10px] font-mono font-bold text-frost-500 uppercase mb-2">Icons</h4>
                <p className="text-xs text-frost-200">Lucide Engineering</p>
              </div>
            </div>
          </motion.div>

          {/* Section: The Vision */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="frost-card p-10 rounded-3xl md:col-span-2 group transition-all duration-500 hover:border-frost-500/30 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Rocket className="h-32 w-32" />
            </div>
            <div className="h-12 w-12 flex items-center justify-center bg-frost-500/10 text-frost-500 rounded-xl mb-8 group-hover:bg-frost-500 group-hover:text-arctic-dark transition-all">
              <Zap className="h-6 w-6" />
            </div>
            <h2 className="text-3xl font-bold text-frost-100 mb-6 font-heading uppercase tracking-tight">Future Roadmap</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 ">
              <div className="space-y-4">
                <div className="h-1 w-12 bg-frost-500" />
                <h3 className="text-lg font-bold text-frost-200 uppercase tracking-tighter">Interactive Labs</h3>
                <p className="text-sm text-frost-400 font-light leading-relaxed">Introducing live browser-based terminal environments for real-time DevOps training.</p>
              </div>
              <div className="space-y-4">
                <div className="h-1 w-12 bg-frost-500/50" />
                <h3 className="text-lg font-bold text-frost-200 uppercase tracking-tighter">Global Clusters</h3>
                <p className="text-sm text-frost-400 font-light leading-relaxed">Expanding the infrastructure map to include multi-cloud verification strategies.</p>
              </div>
              <div className="space-y-4">
                <div className="h-1 w-12 bg-frost-500/30" />
                <h3 className="text-lg font-bold text-frost-200 uppercase tracking-tighter">API Syndication</h3>
                <p className="text-sm text-frost-400 font-light leading-relaxed">Exposing our knowledge base through a public API for community integration.</p>
              </div>
            </div>
          </motion.div>

        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-32 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto p-12 frost-card rounded-[3rem] border-frost-500/20"
        >
          <Terminal className="h-10 w-10 text-frost-500 mx-auto mb-8" />
          <h2 className="text-4xl font-bold text-frost-100 mb-6 font-heading tracking-tight uppercase">Join the Sequence</h2>
          <p className="text-frost-300 font-light mb-10 leading-relaxed">
            Ready to explore the modules? Dive into the archive or check out our active clusters.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/blog" className="px-8 py-4 bg-frost-500 text-arctic-dark rounded-xl font-bold uppercase tracking-widest text-xs shadow-frost hover:-translate-y-1 transition-all">
              Explore the journal
            </Link>
            <Link to="/categories" className="px-8 py-4 bg-white/5 text-frost-300 rounded-xl font-bold uppercase tracking-widest text-xs border border-white/10 hover:bg-white/10 transition-all">
              Explore topics
            </Link>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
};

export default Documentation;
