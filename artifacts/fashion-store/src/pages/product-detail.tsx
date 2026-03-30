import { useState } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useGetProduct } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, MessageCircle, Ruler } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const [, setLocation] = useLocation();
  const id = parseInt(params?.id || "0");
  
  const { data: product, isLoading, isError } = useGetProduct(id);
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>("");

  const sizes = ["S", "M", "L", "XL"];

  if (isLoading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto px-4 py-16 animate-pulse flex flex-col md:flex-row gap-12">
          <div className="w-full md:w-1/2 aspect-[3/4] bg-secondary rounded-lg"></div>
          <div className="w-full md:w-1/2 space-y-6 pt-8">
            <div className="h-8 bg-secondary w-2/3 rounded"></div>
            <div className="h-6 bg-secondary w-1/4 rounded"></div>
            <div className="h-24 bg-secondary w-full rounded"></div>
            <div className="h-12 bg-secondary w-full rounded"></div>
          </div>
        </div>
      </Layout>
    );
  }

  if (isError || !product) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center">
          <h2 className="text-2xl font-serif mb-4">Product not found</h2>
          <Link href="/" className="text-primary hover:underline underline-offset-4">Return to shop</Link>
        </div>
      </Layout>
    );
  }

  // Ensure we have an array of images
  const images = product.images?.length > 0 
    ? product.images 
    : [`https://picsum.photos/seed/${product.id}/600/800`, `https://picsum.photos/seed/${product.id}b/600/800`];

  const nextImage = () => setCurrentImageIdx((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIdx((prev) => (prev - 1 + images.length) % images.length);

  const handleOrderWhatsApp = () => {
    if (!selectedSize) {
      alert("Please select a size first.");
      return;
    }
    const message = `Hi, I want to order ${product.name}, Size: ${selectedSize}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleOrderNow = () => {
    if (!selectedSize) {
      alert("Please select a size first.");
      return;
    }
    // Navigate to order form with product ID and size in state/URL
    setLocation(`/order/${product.id}?size=${selectedSize}`);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24">
        <div className="flex flex-col md:flex-row gap-12 lg:gap-24">
          
          {/* Image Gallery */}
          <div className="w-full md:w-1/2">
            <div className="relative aspect-[3/4] bg-secondary rounded-xl overflow-hidden shadow-md">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImageIdx}
                  src={images[currentImageIdx]}
                  alt={`${product.name} view ${currentImageIdx + 1}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
              
              {images.length > 1 && (
                <>
                  <button 
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition-colors text-black shadow-sm"
                  >
                    <ChevronLeft className="w-5 h-5 -ml-1" />
                  </button>
                  <button 
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center hover:bg-white transition-colors text-black shadow-sm"
                  >
                    <ChevronRight className="w-5 h-5 ml-1" />
                  </button>
                  
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
                    {images.map((_, idx) => (
                      <button 
                        key={idx}
                        onClick={() => setCurrentImageIdx(idx)}
                        className={`w-2 h-2 rounded-full transition-all ${idx === currentImageIdx ? "bg-black w-6" : "bg-black/40"}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Product Details */}
          <div className="w-full md:w-1/2 flex flex-col">
            <div className="mb-8">
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-3">
                {product.category}
              </p>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif uppercase tracking-tight mb-4">
                {product.name}
              </h1>
              <p className="text-2xl font-medium">₹{product.price.toLocaleString()}</p>
            </div>

            <div className="prose prose-sm md:prose-base text-muted-foreground mb-10 leading-relaxed">
              <p>{product.description}</p>
            </div>

            <div className="mb-10">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-medium uppercase tracking-wider">Select Size</span>
                <button className="text-xs text-muted-foreground underline underline-offset-4 flex items-center gap-1 hover:text-foreground">
                  <Ruler className="w-3 h-3" /> Size Guide
                </button>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 border text-sm font-medium transition-all ${
                      selectedSize === size 
                        ? "border-primary bg-primary text-primary-foreground" 
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {!selectedSize && (
                <p className="text-destructive text-xs mt-2">* Please select a size</p>
              )}
            </div>

            <div className="flex flex-col space-y-4 mt-auto">
              <Button 
                onClick={handleOrderNow}
                className="w-full py-6 text-sm uppercase tracking-widest rounded-none shadow-xl shadow-primary/10 hover:-translate-y-0.5 transition-all"
                size="lg"
              >
                Order Now — Secure Checkout
              </Button>
              <Button 
                onClick={handleOrderWhatsApp}
                variant="outline"
                className="w-full py-6 text-sm uppercase tracking-widest rounded-none flex items-center gap-2 border-border hover:bg-secondary"
                size="lg"
              >
                <MessageCircle className="w-4 h-4" />
                Order via WhatsApp
              </Button>
            </div>

            <div className="mt-12 pt-8 border-t border-border/50 text-sm text-muted-foreground space-y-3">
              <p className="flex items-center gap-2">✓ Free Express Shipping in India</p>
              <p className="flex items-center gap-2">✓ 7-Day Easy Returns</p>
              <p className="flex items-center gap-2">✓ 100% Authentic Products</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
