import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useGetOrdersByMobile } from "@workspace/api-client-react";
import { useUser } from "@/hooks/use-user";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Package, ShoppingBag, Clock, MessageSquare } from "lucide-react";
import { format } from "date-fns";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
};

function getStatusColor(status: string): string {
  return statusColors[status.toLowerCase()] || "bg-secondary text-foreground";
}

export default function MyOrders() {
  const { user, isLoggedIn } = useUser();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoggedIn) {
      setLocation("/login?redirect=/my-orders");
    }
  }, [isLoggedIn, setLocation]);

  const { data: orders, isLoading } = useGetOrdersByMobile(user?.mobile || "", {
    query: { enabled: !!user?.mobile }
  });

  if (!isLoggedIn) return null;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-16 md:py-24 min-h-[70vh]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <h1 className="text-3xl font-serif uppercase tracking-wider mb-2">My Orders</h1>
            <p className="text-muted-foreground text-sm">
              Orders for <span className="font-medium text-foreground">{user?.name}</span>
              {" · "}+91 {user?.mobile}
            </p>
          </div>
          <Link href="/help">
            <Button variant="outline" className="rounded-none uppercase tracking-widest text-xs px-5 gap-2 border-border">
              <MessageSquare className="w-3.5 h-3.5" />
              Need Help?
            </Button>
          </Link>
        </div>

        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-card border border-border rounded-xl h-32 animate-pulse" />
            ))}
          </div>
        )}

        {!isLoading && orders && orders.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-24"
          >
            <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground/30 mb-6" />
            <h2 className="text-2xl font-serif uppercase tracking-wider mb-3">No Orders Yet</h2>
            <p className="text-muted-foreground mb-8">You haven't placed any orders. Start exploring our collections.</p>
            <Link href="/">
              <Button className="rounded-none uppercase tracking-widest px-8">
                Shop Now
              </Button>
            </Link>
          </motion.div>
        )}

        {!isLoading && orders && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order, i) => (
              <motion.div
                key={order.orderId}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="bg-card border border-border rounded-xl p-5 md:p-6 hover:border-foreground/30 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-serif text-base font-medium truncate">{order.productName}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        Size: {order.selectedSize} · ₹{order.productPrice.toLocaleString()}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <code className="text-xs bg-secondary px-2 py-0.5 rounded font-mono">{order.orderId}</code>
                        <span className="text-xs text-muted-foreground">
                          Tracking: <span className="font-mono font-medium">{order.trackingCode}</span>
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(order.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3 sm:gap-2 flex-shrink-0">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    {order.estimatedDelivery && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{order.estimatedDelivery}</span>
                      </div>
                    )}
                  </div>
                </div>

                {order.adminNotes && (
                  <div className="mt-4 pt-4 border-t border-border text-sm text-muted-foreground bg-secondary/30 rounded-lg px-4 py-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Store note:</span>
                    <p className="mt-1">{order.adminNotes}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
