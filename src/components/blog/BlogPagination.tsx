import { ChevronLeft, ChevronRight } from "lucide-react";

const BlogPagination = () => {
  return (
    <div className="flex items-center justify-center gap-3 mt-20">
      <button className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-frost-300 hover:text-frost-500 hover:border-frost-500/40 transition-all duration-300 group shadow-lg">
        <ChevronLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
      </button>
      {[1, 2, 3].map((page) => (
        <button
          key={page}
          className={`flex h-12 w-12 items-center justify-center rounded-xl text-xs font-mono font-black transition-all duration-300 border shadow-lg ${
            page === 1
              ? "bg-frost-500 text-arctic-dark border-frost-500 shadow-frost"
              : "border-white/10 bg-white/5 text-frost-400 hover:border-frost-500/20 hover:text-frost-100"
          }`}
        >
          {page === 1 ? `01` : `0${page}`}
        </button>
      ))}
      <div className="w-10 flex justify-center text-frost-500/30 font-mono text-xs font-black">//</div>
      <button
        className={`flex h-12 w-12 items-center justify-center rounded-xl text-xs font-mono font-black border border-white/10 bg-white/5 text-frost-400 hover:border-frost-500/20 hover:text-frost-100 transition-all duration-300 shadow-lg`}
      >
        12
      </button>
      <button className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-frost-300 hover:text-frost-500 hover:border-frost-500/40 transition-all duration-300 group shadow-lg">
        <ChevronRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
};

export default BlogPagination;
