import { Terminal, Github, Twitter, Linkedin, Rss, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

const fetchAboutProfile = async () => {
  const apiUrl = import.meta.env.VITE_API_URL || "";
  const res = await fetch(`${apiUrl}/api/about`);
  if (!res.ok) throw new Error('Network response was not ok');
  return res.json();
};

const Footer = () => {
  const { data: profile } = useQuery({
    queryKey: ['aboutProfile'],
    queryFn: fetchAboutProfile,
  });

  const ensureAbsoluteUrl = (url?: string) => {
    if (!url) return "";
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('mailto:')) {
      return url;
    }
    return `https://${url}`;
  };

  return (
    <footer className="bg-arctic-dark border-t border-white/5 pt-20 pb-10 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6 col-span-1 md:col-span-1">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 flex items-center justify-center bg-frost-500 rounded-lg">
                <Terminal className="h-5 w-5 text-arctic-dark" />
              </div>
              <span className="text-lg font-bold tracking-tighter text-frost-100 uppercase font-heading">
                DevOps<span className="text-frost-500">Chronicle</span>
              </span>
            </Link>
            <p className="text-frost-300 text-sm leading-relaxed font-light">
              Documenting the journey through modern cloud infrastructure, automation, and distributed systems.
            </p>
          </div>

          <div className="space-y-6">
            <h4 className="text-frost-500 font-bold text-xs uppercase tracking-widest">Navigation</h4>
            <ul className="space-y-3">
              {[
                { label: 'Archive', path: '/blog' },
                { label: 'Clusters', path: '/categories' },
                { label: 'About', path: '/about' },
                { label: 'Documentation', path: '/documentation' }
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.path} className="text-sm text-frost-300 hover:text-frost-500 transition-colors flex items-center gap-2 group">
                    <span className="h-1 w-1 bg-frost-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="text-frost-500 font-bold text-xs uppercase tracking-widest">Syndication</h4>
            <ul className="space-y-3">
              {[
                { label: 'RSS Feed', path: '#' },
                { label: 'Newsletter', path: '#' },
                { label: 'JSON Log', path: '#' }
              ].map((item) => (
                <li key={item.label}>
                  <Link to={item.path} className="text-sm text-frost-300 hover:text-frost-500 transition-colors flex items-center gap-2 group">
                    <span className="h-1 w-1 bg-frost-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-6">
            <h4 className="text-frost-500 font-bold text-xs uppercase tracking-widest">Connect</h4>
            <div className="flex gap-4">
              {profile?.socials?.github && (
                <a href={ensureAbsoluteUrl(profile.socials.github)} target="_blank" rel="noopener noreferrer" className="h-10 w-10 flex items-center justify-center rounded-lg glass-button transition-all duration-300 shadow-frost hover:-translate-y-1">
                  <Github className="h-5 w-5" />
                </a>
              )}
              {profile?.socials?.twitter && (
                <a href={ensureAbsoluteUrl(profile.socials.twitter)} target="_blank" rel="noopener noreferrer" className="h-10 w-10 flex items-center justify-center rounded-lg glass-button transition-all duration-300 shadow-frost hover:-translate-y-1">
                  <Twitter className="h-5 w-5" />
                </a>
              )}
              {profile?.socials?.linkedin && (
                <a href={ensureAbsoluteUrl(profile.socials.linkedin)} target="_blank" rel="noopener noreferrer" className="h-10 w-10 flex items-center justify-center rounded-lg glass-button transition-all duration-300 shadow-frost hover:-translate-y-1">
                  <Linkedin className="h-5 w-5" />
                </a>
              )}
              {profile?.socials?.email && (
                <a href={profile.socials.email.startsWith('mailto:') ? profile.socials.email : `mailto:${profile.socials.email}`} className="h-10 w-10 flex items-center justify-center rounded-lg glass-button transition-all duration-300 shadow-frost hover:-translate-y-1">
                  <Mail className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono text-frost-300">
          <p>© {new Date().getFullYear()} DEVOPS_CHRONICLE // ALL_DATA_PERSISTED</p>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-frost-500">PRIVACY_POLICY</Link>
            <Link to="/" className="hover:text-frost-500">TERMS_OF_SERVICE</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
