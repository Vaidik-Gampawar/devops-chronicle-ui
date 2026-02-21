import { ChevronLeft, ChevronRight } from "lucide-react";

const BlogPagination = () => {
  return (
    <div className="flex items-center justify-center gap-2 mt-12">
      <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {[1, 2, 3, 4, 5].map((page) => (
        <button
          key={page}
          className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors ${
            page === 1
              ? "bg-primary text-primary-foreground"
              : "border border-border hover:bg-muted"
          }`}
        >
          {page}
        </button>
      ))}
      <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-muted transition-colors">
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};

export default BlogPagination;
