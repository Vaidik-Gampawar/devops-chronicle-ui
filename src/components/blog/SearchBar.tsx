import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";

const SearchBar = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value) {
      setSearchParams({ ...Object.fromEntries(searchParams), q: value });
    } else {
      const newParams = Object.fromEntries(searchParams);
      delete newParams.q;
      setSearchParams(newParams);
    }
  };

  return (
    <div className="relative group">
      <div className="relative border border-white/10 bg-arctic-dark/50 rounded-xl overflow-hidden focus-within:border-frost-500/50 transition-all duration-500 backdrop-blur-sm">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-frost-500" />
        <input
          type="text"
          placeholder="SEARCH_ARCHIVE..."
          value={query}
          onChange={handleSearch}
          className="w-full pl-12 pr-4 py-4 bg-transparent text-frost-100 text-xs placeholder:text-frost-500/30 focus:outline-none font-mono font-bold tracking-widest uppercase"
        />
      </div>
    </div>
  );
};

export default SearchBar;
