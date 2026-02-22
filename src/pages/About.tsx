import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Github, Twitter, Linkedin, Mail, Terminal, Container, Cloud, GitBranch, Server, Monitor, User, Cpu } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

const fetchAboutProfile = async () => {
  const apiUrl = import.meta.env.VITE_API_URL || "";
  const res = await fetch(`${apiUrl}/api/about`);
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
};

const About = () => {
  const { data: profile, isLoading, isError } = useQuery({
    queryKey: ['aboutProfile'],
    queryFn: fetchAboutProfile,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center">
          <div className="h-10 w-10 border-2 border-frost-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="font-mono text-sm text-frost-500">SYNCHRONIZING_IDENTITY...</p>
        </div>
      </div>
    );
  }

  if (isError || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-32 text-center text-destructive">
          <p className="font-mono">ERROR: PROFILE_LINK_OFFLINE</p>
        </div>
      </div>
    );
  }

  const ensureAbsoluteUrl = (url: string) => {
    if (!url) return "";
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:')) {
      return url;
    }
    return `https://${url}`;
  };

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
              <User className="h-3 w-3" />
              <span>Identity_Protocol_v2.0</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-bold font-heading text-frost-100 mb-10 tracking-tighter">
              The <span className="text-frost-500">Operator</span>
            </h1>
            <p className="text-xl text-frost-300 max-w-2xl mx-auto leading-relaxed font-light">
              {profile.bio || "Architecting resilient systems and documenting the journey through the cloud-native landscape."}
            </p>
          </motion.div>
        </div>
        
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-64 bg-frost-500/5 blur-[120px] -z-10" />
      </section>

      {/* Profile & Skills */}
      <section className="container mx-auto px-4 py-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Profile Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="frost-card p-10 rounded-3xl lg:col-span-1 flex flex-col items-center text-center"
          >
            <div className="h-32 w-32 rounded-2xl bg-gradient-to-br from-frost-500 to-secondary p-1 mb-6 shadow-frost">
              <div className="h-full w-full bg-arctic-dark rounded-xl overflow-hidden flex items-center justify-center">
                {profile.profileImage ? (
                  <img src={profile.profileImage} alt={profile.name} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500" />
                ) : (
                  <Terminal className="h-16 w-16 text-frost-500/20" />
                )}
              </div>
            </div>
            <h2 className="text-2xl font-bold text-frost-100 mb-2 font-heading">{profile.name}</h2>
            <p className="text-frost-500 font-mono text-xs uppercase tracking-widest font-bold mb-6">{profile.role || "SRE // Cloud Architect"}</p>
            
            <div className="flex gap-4 mb-8">
              {profile.socials?.github && (
                <a href={ensureAbsoluteUrl(profile.socials.github)} target="_blank" rel="noopener noreferrer" className="h-10 w-10 flex items-center justify-center rounded-lg glass-button transition-all">
                  <Github className="h-5 w-5" />
                </a>
              )}
              {profile.socials?.twitter && (
                <a href={ensureAbsoluteUrl(profile.socials.twitter)} target="_blank" rel="noopener noreferrer" className="h-10 w-10 flex items-center justify-center rounded-lg glass-button transition-all">
                  <Twitter className="h-5 w-5" />
                </a>
              )}
              {profile.socials?.linkedin && (
                <a href={ensureAbsoluteUrl(profile.socials.linkedin)} target="_blank" rel="noopener noreferrer" className="h-10 w-10 flex items-center justify-center rounded-lg glass-button transition-all">
                  <Linkedin className="h-5 w-5" />
                </a>
              )}
            </div>

            <div className="w-full space-y-4 pt-8 border-t border-white/5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-frost-400 font-mono uppercase">Node_Status:</span>
                <span className="text-green-400 font-mono font-bold">ONLINE</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-frost-400 font-mono uppercase">Location:</span>
                <span className="text-frost-200 font-mono font-bold uppercase tracking-widest">Earth_Cluster</span>
              </div>
            </div>
          </motion.div>

          {/* Skills Section */}
          <div className="lg:col-span-2 space-y-12">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10">
              {profile.skills?.map((skill: any, idx: number) => (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                  className="space-y-3"
                >
                  <div className="flex justify-between items-end">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-frost-500 animate-pulse" />
                      <span className="text-sm font-bold text-frost-100 font-heading uppercase tracking-wider">{skill.name}</span>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-frost-500 tracking-tighter">{skill.percentage}%</span>
                  </div>
                  <div className="h-[3px] w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.percentage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, delay: 0.2 + idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full bg-gradient-to-r from-frost-500/20 via-frost-500 to-white shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {(!profile.skills || profile.skills.length === 0) && (
              <div className="frost-card p-10 rounded-2xl border-dashed border-white/10 text-center">
                <Terminal className="h-8 w-8 text-frost-500/20 mx-auto mb-4" />
                <p className="text-sm text-frost-400 font-mono uppercase tracking-widest">Awaiting_Capability_Registry...</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Journey Timeline */}
      <section className="container mx-auto px-4 py-32 relative z-10">
        <h2 className="text-xs font-mono font-bold uppercase tracking-[0.4em] text-frost-500 mb-20 text-center">Process_Execution_Trace</h2>
        
        <div className="max-w-3xl mx-auto space-y-12">
          {profile.journey?.map((item: any, idx: number) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: idx % 2 === 0 ? -20 : 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative pl-12 border-l-2 border-frost-500/20 pb-12 last:pb-0"
            >
              <div className="absolute left-[-9px] top-0 h-4 w-4 rounded-full bg-arctic-dark border-2 border-frost-500 shadow-frost" />
              <div className="absolute left-[30px] top-0 font-mono text-xl font-bold text-frost-500 leading-none">{item.date}</div>
              <div className="pt-8">
                <h3 className="text-2xl font-bold text-frost-100 mb-3 font-heading uppercase tracking-tight">{item.title}</h3>
                <p className="text-frost-300 font-light leading-relaxed">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
