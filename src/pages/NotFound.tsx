import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: Access violation at node:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="frost-card p-12 text-center max-w-lg w-full rounded-3xl relative z-10 shadow-frost-lg">
        <h1 className="mb-6 text-9xl font-bold font-heading text-frost-500 tracking-tighter animate-pulse-glow">404</h1>
        <div className="h-1 w-16 bg-frost-500/20 mx-auto mb-10 rounded-full" />
        <p className="mb-12 text-lg text-frost-300 font-light leading-relaxed">
          Access Denied. The requested node <code className="text-frost-500 font-mono text-sm bg-frost-500/10 px-2 py-1 rounded border border-frost-500/20">{location.pathname}</code> does not exist in the current archive.
        </p>
        <a 
          href="/" 
          className="inline-flex items-center justify-center px-10 py-4 bg-frost-500 text-arctic-dark font-bold hover:bg-frost-400 rounded-xl shadow-frost transition-all duration-300 uppercase tracking-widest text-xs"
        >
          Return to Core Archive
        </a>
      </div>

      {/* Background Decor */}
      <div className="absolute top-[20%] left-[10%] w-64 h-64 bg-frost-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[10%] w-96 h-96 bg-secondary/10 rounded-full blur-[120px] pointer-events-none" />
    </div>
  );
};

export default NotFound;
