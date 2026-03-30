import { useState } from "react";
import { useTrackOrder } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Package, MapPin, Truck, CheckCircle, Info, Hash } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function OrderTracking() {
  const [searchInput, setSearchInput] = useState("");
  const [submittedCode, setSubmittedCode] = useState("");

  const { data: order, isLoading, isError } = useTrackOrder(submittedCode, {
    query: { enabled: !!submittedCode, retry: false }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSubmittedCode(searchInput.trim());
    }
  };

  const getStatusStep = (status: string) => {
    const s = status.toLowerCase();
    if (s.includes("pending")) return 1;
    if (s.includes("confirmed")) return 2;
    if (s.includes("shipped")) return 3;
    if (s.includes("delivered")) return 4;
    return 1;
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-16 md:py-24 min-h-[70vh]">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-serif uppercase tracking-wider mb-4">Track Your Order</h1>
          <p className="text-muted-foreground">Enter your Order ID or 6-digit Tracking Code to see live updates.</p>
        </div>

        <div className="max-w-md mx-auto mb-4">
          <form onSubmit={handleSearch} className="relative flex items-center">
            <Input
              type="text"
              placeholder="Order ID or 6-digit Tracking Code"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pr-24 py-6 text-base rounded-full border-border bg-card shadow-sm"
            />
            <Button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 rounded-full px-6"
              disabled={isLoading || !searchInput}
            >
              {isLoading ? "Searching..." : <Search className="w-4 h-4" />}
            </Button>
          </form>
        </div>

        <div className="max-w-md mx-auto mb-16">
          <div className="flex items-center gap-6 text-xs text-muted-foreground mt-3 px-2">
            <div className="flex items-center gap-1.5">
              <Hash className="w-3 h-3" />
              <span>Order ID e.g. <code className="bg-secondary px-1 py-0.5 rounded text-xs">ORD98211234567890</code></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>OR 6-digit code e.g. <code className="bg-secondary px-1 py-0.5 rounded text-xs">482913</code></span>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {isError && submittedCode && (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="text-center p-8 bg-destructive/5 text-destructive rounded-xl border border-destructive/20"
            >
              <Info className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <p className="font-medium">Order not found.</p>
              <p className="text-sm mt-1 opacity-80">Please check your Order ID or Tracking Code and try again.</p>
            </motion.div>
          )}

          {order && (
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-card rounded-2xl border border-border shadow-lg p-6 md:p-10"
            >
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b pb-6 mb-8 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Order</p>
                  <h2 className="text-2xl font-mono font-bold">{order.orderId}</h2>
                  <p className="text-xs text-muted-foreground mt-1">Tracking Code: <span className="font-mono font-semibold">{order.trackingCode}</span></p>
                </div>
                <div className="md:text-right">
                  <p className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Expected Delivery</p>
                  <p className="text-xl font-medium text-primary">
                    {order.estimatedDelivery || "To be updated"}
                  </p>
                </div>
              </div>

              {/* Progress Timeline */}
              <div className="mb-12 overflow-x-auto pb-4">
                <div className="min-w-[500px] flex justify-between relative">
                  <div className="absolute top-5 left-8 right-8 h-0.5 bg-secondary -z-10"></div>
                  <div
                    className="absolute top-5 left-8 h-0.5 bg-primary -z-10 transition-all duration-1000"
                    style={{ width: `${(getStatusStep(order.status) - 1) * 33.33}%` }}
                  ></div>

                  {[
                    { label: "Pending", icon: Package, step: 1 },
                    { label: "Confirmed", icon: CheckCircle, step: 2 },
                    { label: "Shipped", icon: Truck, step: 3 },
                    { label: "Delivered", icon: MapPin, step: 4 }
                  ].map((item) => {
                    const isActive = getStatusStep(order.status) >= item.step;
                    const isCurrent = getStatusStep(order.status) === item.step;

                    return (
                      <div key={item.label} className="flex flex-col items-center relative z-10 w-24">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-500 mb-3 ${
                          isActive ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                        }`}>
                          <item.icon className="w-5 h-5" />
                        </div>
                        <span className={`text-xs uppercase tracking-wider font-medium text-center ${
                          isActive ? "text-foreground" : "text-muted-foreground"
                        }`}>
                          {item.label}
                        </span>
                        {isCurrent && (
                          <span className="absolute -bottom-6 text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded-full font-medium">Current</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-secondary/30 rounded-xl p-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Item Details</h4>
                  <p className="font-serif text-lg">{order.productName}</p>
                  <p className="text-sm text-muted-foreground">Size: {order.selectedSize}</p>
                  <p className="font-medium mt-2">₹{order.productPrice.toLocaleString()}</p>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Admin Notes</h4>
                  {order.adminNotes ? (
                    <div className="bg-primary/5 border border-primary/10 p-4 rounded-lg text-sm italic">
                      "{order.adminNotes}"
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No notes from the store team yet.</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
