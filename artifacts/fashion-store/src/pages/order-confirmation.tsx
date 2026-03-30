import { useRoute, Link } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { motion } from "framer-motion";
import { Check, Package, MapPin, CreditCard, Clock, Copy, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button
      onClick={handleCopy}
      className="ml-2 text-muted-foreground hover:text-foreground transition-colors"
      title="Copy"
    >
      {copied ? <CheckCheck className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
    </button>
  );
}

export default function OrderConfirmation() {
  const [, params] = useRoute("/confirmation/:orderId");
  const orderId = params?.orderId || "";

  const { data: order, isLoading } = useGetOrder(orderId);

  if (isLoading) return <Layout><div className="p-24 text-center">Loading order details...</div></Layout>;
  if (!order) return <Layout><div className="p-24 text-center">Order not found.</div></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Check className="w-10 h-10" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif uppercase tracking-wider mb-4">Order Confirmed</h1>
          <p className="text-muted-foreground text-lg max-w-lg mx-auto">
            Thank you for your purchase. Your order has been placed and will be processed soon.
          </p>
        </motion.div>

        {/* Order ID + Tracking Code — Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="bg-foreground text-background rounded-2xl p-8 mb-8 text-center shadow-xl"
        >
          <p className="text-xs uppercase tracking-widest text-background/60 mb-6">
            Save these details to track your order
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="bg-background/10 rounded-xl p-6">
              <p className="text-xs uppercase tracking-widest text-background/60 mb-2">Order ID</p>
              <div className="flex items-center justify-center gap-1">
                <span className="font-mono text-2xl font-bold tracking-wider">{order.orderId}</span>
                <CopyButton value={order.orderId} />
              </div>
            </div>
            <div className="bg-background/10 rounded-xl p-6">
              <p className="text-xs uppercase tracking-widest text-background/60 mb-2">Tracking Code</p>
              <div className="flex items-center justify-center gap-1">
                <span className="font-mono text-2xl font-bold tracking-widest">{order.trackingCode}</span>
                <CopyButton value={order.trackingCode} />
              </div>
            </div>
          </div>
          <p className="text-xs text-background/50 mt-6">
            Use either the Order ID or Tracking Code on the Track Order page to check your delivery status.
          </p>
        </motion.div>

        <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
          <div className="bg-secondary p-6 border-b border-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Order Number</p>
              <p className="font-mono text-lg font-medium">{order.orderId}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-sm text-muted-foreground uppercase tracking-widest mb-1">Date</p>
              <p className="font-medium">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
          </div>

          <div className="p-6 md:p-10 grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* Left Col */}
            <div className="space-y-8">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-muted-foreground mb-4 pb-2 border-b">
                  <Package className="w-4 h-4" /> Item Details
                </h3>
                <div className="flex gap-4">
                  <div className="flex-grow">
                    <p className="font-serif text-lg">{order.productName}</p>
                    <p className="text-sm text-muted-foreground mt-1">Size: {order.selectedSize}</p>
                  </div>
                  <p className="font-medium">₹{order.productPrice.toLocaleString()}</p>
                </div>
              </div>

              <div>
                <h3 className="flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-muted-foreground mb-4 pb-2 border-b">
                  <CreditCard className="w-4 h-4" /> Payment Summary
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>₹{order.productPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="flex justify-between font-medium text-base pt-2 mt-2 border-t">
                    <span>Total Paid</span>
                    <span>₹{order.productPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col */}
            <div className="space-y-8">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-muted-foreground mb-4 pb-2 border-b">
                  <MapPin className="w-4 h-4" /> Shipping Address
                </h3>
                <div className="text-sm leading-relaxed">
                  <p className="font-medium mb-1">{order.customerName}</p>
                  <p className="text-muted-foreground">{order.customerAddress}</p>
                  <p className="text-muted-foreground">Pincode: {order.customerPincode}</p>
                  <p className="text-muted-foreground mt-2">Phone: +91 {order.userMobile}</p>
                </div>
              </div>

              <div>
                <h3 className="flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-muted-foreground mb-4 pb-2 border-b">
                  <Clock className="w-4 h-4" /> Delivery Status
                </h3>
                <div className="bg-secondary/50 p-4 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Status</span>
                    <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded font-medium">{order.status}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Estimated Delivery</span>
                    <span>{order.estimatedDelivery || "Will be updated soon"}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href={`/track`}>
            <Button variant="outline" className="rounded-none uppercase tracking-widest px-8 w-full sm:w-auto">
              Track Order
            </Button>
          </Link>
          <Link href="/my-orders">
            <Button variant="outline" className="rounded-none uppercase tracking-widest px-8 w-full sm:w-auto">
              My Orders
            </Button>
          </Link>
          <Link href="/">
            <Button className="rounded-none uppercase tracking-widest px-8 w-full sm:w-auto">
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>
    </Layout>
  );
}
