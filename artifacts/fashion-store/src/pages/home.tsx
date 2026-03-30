import { useState } from "react";
import { Link } from "wouter";
import { useGetProducts } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Layout } from "@/components/layout";
import { Search, Filter, SlidersHorizontal } from "lucide-react";

export default function Home() {
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);
  
  const { data: products, isLoading } = useGetProducts({ 
    category: category || undefined,
    search: search || undefined
  });

  const categories = ["All", "T-Shirt", "Pants", "Trousers", "Outerwear"];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[60vh] md:h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-fashion.png`}
            alt="New Collection"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/30" />
        </div>
        <div className="relative z-10 text-center text-white px-4">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl lg:text-7xl font-serif uppercase tracking-widest mb-6"
          >
            The New Minimal
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-lg md:text-xl font-light tracking-wide max-w-2xl mx-auto"
          >
            Elevate your everyday with our latest collection of impeccably crafted essentials.
          </motion.p>
        </div>
      </section>

      {/* Shop Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 space-y-6 md:space-y-0">
          <h2 className="text-3xl font-serif uppercase tracking-wider">Latest Arrivals</h2>
          
          <div className="w-full md:w-auto flex flex-col sm:flex-row items-center gap-4">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input 
                type="text" 
                placeholder="Search collection..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-secondary border-none rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-border rounded-full text-sm font-medium hover:bg-secondary transition-colors w-full sm:w-auto justify-center"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-12"
            >
              <div className="p-6 bg-secondary/50 rounded-2xl border border-border">
                <h3 className="text-sm font-medium uppercase tracking-wider mb-4">Categories</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setCategory(cat === "All" ? "" : cat)}
                      className={`px-4 py-2 rounded-full text-sm transition-all ${
                        (category === cat || (category === "" && cat === "All"))
                          ? "bg-primary text-primary-foreground"
                          : "bg-background border border-border hover:border-primary text-foreground"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-16">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="animate-pulse">
                <div className="bg-secondary aspect-[3/4] rounded-lg mb-4"></div>
                <div className="h-4 bg-secondary w-2/3 mb-2 rounded"></div>
                <div className="h-4 bg-secondary w-1/3 rounded"></div>
              </div>
            ))}
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            <p className="text-lg">No products found matching your criteria.</p>
            <button 
              onClick={() => { setCategory(""); setSearch(""); }}
              className="mt-4 underline underline-offset-4 hover:text-primary transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-10 md:gap-x-8 md:gap-y-16">
            {products?.map((product, index) => (
              <motion.div 
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className="group cursor-pointer"
              >
                <Link href={`/product/${product.id}`} className="block">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-secondary mb-4">
                    <img 
                      src={product.images[0] || `https://picsum.photos/seed/${product.id}/400/500`} 
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{product.category}</span>
                    <h3 className="text-sm md:text-base font-medium mb-1 font-serif group-hover:underline underline-offset-4">{product.name}</h3>
                    <span className="text-sm font-medium">₹{product.price.toLocaleString()}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}

// Temporary internal definition since we don't have it exported from a UI file directly accessible
function AnimatePresence({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
