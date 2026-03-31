import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import {
  useGetProducts, useCreateProduct, useUpdateProduct, useDeleteProduct,
  useGetOrders, useUpdateOrder,
  useGetComplaints, useReplyToComplaint,
  useGetBanners, useCreateBanner, useUpdateBanner, useDeleteBanner,
} from "@workspace/api-client-react";
import { useAdminAuth } from "@/hooks/use-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import {
  LogOut, Package, ShoppingBag, MessageSquare, Image as ImageIcon,
  Plus, Edit2, Trash2, RefreshCw, ChevronLeft, ChevronRight,
  Upload, X, CheckCircle, Archive, AlertCircle, Store, Menu
} from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import {
  getGetProductsQueryKey, getGetOrdersQueryKey,
  getGetComplaintsQueryKey, getGetBannersQueryKey,
} from "@workspace/api-client-react";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("image", file);
  const res = await fetch(`${BASE}/api/upload`, { method: "POST", body: form });
  if (!res.ok) throw new Error("Upload failed");
  const data = await res.json();
  return data.url as string;
}

type AdminSection = "orders" | "products" | "complaints" | "banners";

// --- LOGIN VIEW ---
export function AdminLogin() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAdminAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    setTimeout(() => {
      const success = login(password);
      if (success) {
        setLocation("/admin");
      } else {
        setError("Incorrect password. Please try again.");
        setIsLoading(false);
      }
    }, 300);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-zinc-100 p-8">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-zinc-900 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Store className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-xl font-bold text-zinc-900">Maison Admin</h1>
          <p className="text-sm text-zinc-500 mt-1">Enter your password to continue</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
            className="h-12 text-center tracking-widest text-base border-zinc-200 focus-visible:ring-zinc-900"
            autoFocus
            autoComplete="current-password"
          />
          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 px-3 py-2 rounded-lg">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <Button
            type="submit"
            className="w-full h-12 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-medium"
            disabled={isLoading || !password}
          >
            {isLoading ? "Verifying..." : "Sign In"}
          </Button>
        </form>
      </div>
    </div>
  );
}

// --- DASHBOARD VIEW ---
export default function AdminDashboard() {
  const { isAdmin, isLoading, logout } = useAdminAuth();
  const [, setLocation] = useLocation();
  const [section, setSection] = useState<AdminSection>("orders");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: complaints } = useGetComplaints();

  const unreadComplaints = complaints?.filter(c => c.replied && !c.readByUser).length || 0;
  const unrepliedComplaints = complaints?.filter(c => !c.replied).length || 0;
  const totalNotifs = unreadComplaints + unrepliedComplaints;

  useEffect(() => {
    if (!isLoading && !isAdmin) setLocation("/admin/login");
  }, [isAdmin, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <RefreshCw className="w-6 h-6 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (!isAdmin) return null;

  const navItems: { id: AdminSection; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: "orders", label: "Orders", icon: Package },
    { id: "products", label: "Products", icon: ShoppingBag },
    { id: "complaints", label: "Complaints", icon: MessageSquare, badge: totalNotifs },
    { id: "banners", label: "Banners", icon: ImageIcon },
  ];

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Sidebar Overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 left-0 h-screen w-64 bg-zinc-900 text-white flex flex-col z-40
        transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        <div className="flex items-center gap-3 px-6 py-5 border-b border-zinc-700/50">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
            <Store className="w-4 h-4 text-zinc-900" />
          </div>
          <div>
            <p className="font-bold text-sm tracking-wide">MAISON</p>
            <p className="text-xs text-zinc-400">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setSection(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative ${
                  isActive
                    ? "bg-white text-zinc-900"
                    : "text-zinc-400 hover:text-white hover:bg-zinc-800"
                }`}
              >
                <item.icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
                {(item.badge ?? 0) > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-zinc-700/50 space-y-1">
          <button
            onClick={() => setLocation("/")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            ← View Store
          </button>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-zinc-200 sticky top-0 z-20 flex items-center gap-4 px-4 md:px-8 h-14">
          <button
            className="lg:hidden p-2 -ml-2 text-zinc-500 hover:text-zinc-900"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="font-semibold text-zinc-900 capitalize">{section}</h1>
        </header>

        {/* Section Content */}
        <main className="flex-1 p-4 md:p-8 overflow-auto">
          {section === "orders" && <OrdersSection />}
          {section === "products" && <ProductsSection />}
          {section === "complaints" && <ComplaintsSection />}
          {section === "banners" && <BannersSection />}
        </main>
      </div>
    </div>
  );
}

// ==================== ORDERS ====================
function OrdersSection() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { data, isLoading } = useGetOrders({ page, limit: 15 });
  const orders = data?.orders ?? [];
  const totalPages = data?.totalPages ?? 1;
  const total = data?.total ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">All Orders</h2>
          <p className="text-sm text-zinc-500">{total} total orders</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey() })}
          className="gap-2 border-zinc-200"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <RefreshCw className="w-5 h-5 animate-spin text-zinc-400" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState icon={Package} title="No orders yet" desc="Orders will appear here once customers start buying." />
      ) : (
        <>
          <div className="space-y-3">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4">
              <p className="text-sm text-zinc-500">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="border-zinc-200 gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="border-zinc-200 gap-1"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function OrderCard({ order }: { order: any }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { mutate: updateOrder, isPending } = useUpdateOrder();
  const { register, handleSubmit, setValue } = useForm({
    defaultValues: {
      status: order.status,
      paymentStatus: order.paymentStatus,
      estimatedDelivery: order.estimatedDelivery || "",
      adminNotes: order.adminNotes || "",
    },
  });

  const onSubmit = (data: any) => {
    updateOrder(
      { orderId: order.orderId, data: { status: data.status, paymentStatus: data.paymentStatus, estimatedDelivery: data.estimatedDelivery || null, adminNotes: data.adminNotes || null } },
      { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey() }); setOpen(false); } }
    );
  };

  const statusColor: Record<string, string> = {
    Pending: "bg-amber-100 text-amber-800",
    Confirmed: "bg-blue-100 text-blue-800",
    Shipped: "bg-purple-100 text-purple-800",
    Delivered: "bg-green-100 text-green-800",
  };

  return (
    <>
      <div className="bg-white rounded-xl border border-zinc-200 p-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-sm font-bold text-zinc-900">{order.orderId}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor[order.status] || "bg-zinc-100 text-zinc-800"}`}>{order.status}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${order.paymentStatus === "Paid" ? "bg-green-100 text-green-800" : "bg-zinc-100 text-zinc-600"}`}>{order.paymentStatus}</span>
            </div>
            <p className="text-sm text-zinc-500">{format(new Date(order.createdAt), "MMM d, yyyy · h:mm a")}</p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOpen(true)}
            className="border-zinc-200 gap-1.5 flex-shrink-0 text-xs"
          >
            <Edit2 className="w-3 h-3" /> Manage
          </Button>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1">Customer</p>
            <p className="font-medium text-zinc-900">{order.customerName}</p>
            <p className="text-zinc-500">+91 {order.userMobile}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1">Product</p>
            <p className="font-medium text-zinc-900 truncate">{order.productName}</p>
            <p className="text-zinc-500">Size: {order.selectedSize} · ₹{order.productPrice.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1">Address</p>
            <p className="text-zinc-700 line-clamp-2">{order.customerAddress}</p>
            <p className="text-zinc-500">PIN: {order.customerPincode}</p>
          </div>
        </div>

        {order.adminNotes && (
          <div className="mt-3 pt-3 border-t border-zinc-100 text-xs text-zinc-500 italic">
            Note: {order.adminNotes}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Manage Order</DialogTitle>
          </DialogHeader>
          <div className="bg-zinc-50 rounded-lg p-4 text-sm space-y-1 text-zinc-700">
            <p><span className="font-medium">{order.customerName}</span> · +91 {order.userMobile}</p>
            <p>{order.productName} (Size {order.selectedSize}) · ₹{order.productPrice.toLocaleString()}</p>
            <p className="font-mono text-xs text-zinc-500">{order.orderId}</p>
          </div>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-600">Order Status</label>
                <Select defaultValue={order.status} onValueChange={(v) => setValue("status", v)}>
                  <SelectTrigger className="h-9 border-zinc-200"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["Pending", "Confirmed", "Shipped", "Delivered"].map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-600">Payment</label>
                <Select defaultValue={order.paymentStatus} onValueChange={(v) => setValue("paymentStatus", v)}>
                  <SelectTrigger className="h-9 border-zinc-200"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pending">Pending</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600">Estimated Delivery</label>
              <Input {...register("estimatedDelivery")} placeholder="e.g. Apr 10, 2025 or 5–7 days" className="h-9 border-zinc-200" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600">Note to Customer</label>
              <Textarea {...register("adminNotes")} placeholder="Optional message visible to customer..." className="h-20 border-zinc-200 resize-none" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1 border-zinc-200" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending} className="flex-1 bg-zinc-900 hover:bg-zinc-800">
                {isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ==================== PRODUCTS ====================
function ProductsSection() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>("all");
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);

  const stockStatusParam = filter === "all" ? "all" : filter;
  const { data: products = [], isLoading } = useGetProducts(
    filter === "all" ? {} : { stockStatus: filter },
    { query: { queryKey: [...getGetProductsQueryKey(), filter] } }
  );
  const { mutate: deleteProduct } = useDeleteProduct();
  const { mutate: updateProduct } = useUpdateProduct();

  const handleDelete = (id: number, name: string) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    deleteProduct({ id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() }) });
  };

  const handleStockToggle = (product: any, status: string) => {
    updateProduct(
      { id: product.id, data: { stockStatus: status } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() }) }
    );
  };

  const stockColors: Record<string, string> = {
    in_stock: "bg-green-100 text-green-800",
    out_of_stock: "bg-amber-100 text-amber-800",
    archived: "bg-zinc-100 text-zinc-600",
  };
  const stockLabels: Record<string, string> = {
    in_stock: "In Stock",
    out_of_stock: "Out of Stock",
    archived: "Archived",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Products</h2>
          <p className="text-sm text-zinc-500">{products.length} items</p>
        </div>
        <Button
          onClick={() => { setEditProduct(null); setShowForm(true); }}
          className="bg-zinc-900 hover:bg-zinc-800 gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {[["all", "All"], ["in_stock", "In Stock"], ["out_of_stock", "Out of Stock"], ["archived", "Archived"]].map(([val, label]) => (
          <button
            key={val}
            onClick={() => setFilter(val)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === val ? "bg-zinc-900 text-white" : "bg-white border border-zinc-200 text-zinc-600 hover:border-zinc-400"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <RefreshCw className="w-5 h-5 animate-spin text-zinc-400" />
        </div>
      ) : products.length === 0 ? (
        <EmptyState icon={ShoppingBag} title="No products" desc="Add your first product to get started." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
              <div className="aspect-[4/3] bg-zinc-100 relative overflow-hidden">
                {product.images[0] ? (
                  <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-300">
                    <ShoppingBag className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute top-2 left-2">
                  <span className={`text-[10px] px-2 py-1 rounded-full font-semibold ${stockColors[product.stockStatus] || "bg-zinc-100 text-zinc-600"}`}>
                    {stockLabels[product.stockStatus] || product.stockStatus}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <p className="font-semibold text-zinc-900 truncate">{product.name}</p>
                  <p className="text-sm text-zinc-500">{product.category} · ₹{product.price.toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <Select value={product.stockStatus} onValueChange={(v) => handleStockToggle(product, v)}>
                    <SelectTrigger className="h-8 text-xs flex-1 border-zinc-200">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_stock">In Stock</SelectItem>
                      <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectContent>
                  </Select>
                  <button
                    onClick={() => { setEditProduct(product); setShowForm(true); }}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:border-zinc-400 transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(product.id, product.name)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-zinc-200 text-zinc-400 hover:text-red-600 hover:border-red-200 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProductFormModal
        open={showForm}
        onClose={() => { setShowForm(false); setEditProduct(null); }}
        product={editProduct}
      />
    </div>
  );
}

function ImageUploadSlot({
  index, value, onChange
}: { index: number; value: string; onChange: (url: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch {
      alert("Image upload failed. Please try again.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="relative">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      {value ? (
        <div className="relative aspect-square rounded-lg overflow-hidden border-2 border-zinc-200 group">
          <img src={value} alt={`Image ${index + 1}`} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-zinc-900 hover:bg-white"
              disabled={uploading}
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-red-600 hover:bg-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="aspect-square w-full rounded-lg border-2 border-dashed border-zinc-300 hover:border-zinc-500 transition-colors flex flex-col items-center justify-center gap-2 text-zinc-400 hover:text-zinc-600"
        >
          {uploading ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <>
              <Upload className="w-5 h-5" />
              <span className="text-[11px] font-medium">Upload</span>
            </>
          )}
        </button>
      )}
      <span className="absolute -top-2 -right-2 w-5 h-5 bg-zinc-800 text-white text-[10px] rounded-full flex items-center justify-center font-bold z-10">
        {index + 1}
      </span>
    </div>
  );
}

function ProductFormModal({ open, onClose, product }: { open: boolean; onClose: () => void; product: any }) {
  const queryClient = useQueryClient();
  const { mutate: createProduct, isPending: creating } = useCreateProduct();
  const { mutate: updateProduct, isPending: updating } = useUpdateProduct();
  const isPending = creating || updating;

  const isEdit = !!product;
  const [images, setImages] = useState<[string, string, string]>(["", "", ""]);
  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: { name: "", price: "", category: "", description: "", stockStatus: "in_stock" },
  });

  useEffect(() => {
    if (open) {
      if (product) {
        reset({ name: product.name, price: String(product.price), category: product.category, description: product.description, stockStatus: product.stockStatus || "in_stock" });
        setImages([product.images[0] || "", product.images[1] || "", product.images[2] || ""]);
      } else {
        reset({ name: "", price: "", category: "", description: "", stockStatus: "in_stock" });
        setImages(["", "", ""]);
      }
    }
  }, [open, product, reset]);

  const onSubmit = (data: any) => {
    const filteredImages = images.filter(Boolean);
    const payload = {
      name: data.name,
      price: Number(data.price),
      category: data.category,
      description: data.description,
      images: filteredImages.length > 0 ? filteredImages : [`https://picsum.photos/seed/${Date.now()}/400/500`],
      stockStatus: data.stockStatus,
    };
    if (isEdit) {
      updateProduct({ id: product.id, data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() }); onClose(); }
      });
    } else {
      createProduct({ data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey() }); onClose(); }
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold">{isEdit ? "Edit Product" : "Add New Product"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">
          <div className="grid grid-cols-3 gap-3">
            {([0, 1, 2] as const).map((i) => (
              <ImageUploadSlot
                key={i}
                index={i}
                value={images[i]}
                onChange={(url) => {
                  const next = [...images] as [string, string, string];
                  next[i] = url;
                  setImages(next);
                }}
              />
            ))}
          </div>
          <p className="text-xs text-zinc-500 -mt-2">Upload up to 3 product images directly from your device.</p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5 col-span-2">
              <label className="text-xs font-medium text-zinc-600">Product Name *</label>
              <Input required {...register("name")} placeholder="e.g. Classic White Tee" className="border-zinc-200 h-9" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600">Price (₹) *</label>
              <Input type="number" min="0" required {...register("price")} placeholder="999" className="border-zinc-200 h-9" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600">Category *</label>
              <Input required {...register("category")} placeholder="T-Shirt, Pants..." className="border-zinc-200 h-9" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600">Description *</label>
            <Textarea required {...register("description")} className="border-zinc-200 resize-none h-20" placeholder="Describe the product..." />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-600">Stock Status</label>
            <Select defaultValue={watch("stockStatus")} onValueChange={(v) => setValue("stockStatus", v)}>
              <SelectTrigger className="border-zinc-200 h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1 border-zinc-200" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="flex-1 bg-zinc-900 hover:bg-zinc-800">
              {isPending ? "Saving..." : isEdit ? "Save Changes" : "Add Product"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ==================== COMPLAINTS ====================
function ComplaintsSection() {
  const queryClient = useQueryClient();
  const { data: complaints = [], isLoading } = useGetComplaints();
  const { mutate: reply, isPending: replying } = useReplyToComplaint();
  const [replyId, setReplyId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");

  const handleReply = () => {
    if (!replyId || !replyText.trim()) return;
    reply(
      { id: replyId, data: { reply: replyText.trim() } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetComplaintsQueryKey() });
          setReplyId(null);
          setReplyText("");
        }
      }
    );
  };

  const selected = complaints.find(c => c.id === replyId);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-zinc-900">Customer Messages</h2>
        <p className="text-sm text-zinc-500">{complaints.length} total messages</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <RefreshCw className="w-5 h-5 animate-spin text-zinc-400" />
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No messages yet" desc="Customer messages will appear here." />
      ) : (
        <div className="space-y-3">
          {[...complaints].reverse().map((c) => (
            <div key={c.id} className="bg-white rounded-xl border border-zinc-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-semibold text-sm text-zinc-900">{c.userName}</span>
                    <span className="text-xs text-zinc-400">+91 {c.userMobile}</span>
                    {!c.replied && (
                      <span className="w-2 h-2 bg-red-500 rounded-full" title="Awaiting reply" />
                    )}
                    {c.replied && !c.readByUser && (
                      <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Reply sent</span>
                    )}
                    {c.replied && c.readByUser && (
                      <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mb-2">{format(new Date(c.createdAt), "MMM d, yyyy · h:mm a")}</p>
                  <p className="text-sm font-medium text-zinc-800 mb-1">{c.subject}</p>
                  <p className="text-sm text-zinc-600">{c.message}</p>
                  {c.adminReply && (
                    <div className="mt-3 bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-sm">
                      <p className="text-xs font-semibold text-zinc-500 mb-1">Your reply:</p>
                      <p className="text-zinc-700">{c.adminReply}</p>
                    </div>
                  )}
                </div>
                <Button
                  size="sm"
                  variant={c.replied ? "outline" : "default"}
                  className={`flex-shrink-0 text-xs ${!c.replied ? "bg-zinc-900 hover:bg-zinc-800" : "border-zinc-200"}`}
                  onClick={() => { setReplyId(c.id); setReplyText(c.adminReply || ""); }}
                >
                  {c.replied ? "Edit Reply" : "Reply"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={replyId !== null} onOpenChange={(v) => !v && setReplyId(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">Reply to Customer</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="bg-zinc-50 rounded-lg p-4 text-sm text-zinc-700 space-y-1">
              <p><span className="font-medium">{selected.userName}</span> — {selected.subject}</p>
              <p className="text-zinc-500">{selected.message}</p>
            </div>
          )}
          <div className="space-y-3 pt-2">
            <Textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Type your reply..."
              className="h-28 border-zinc-200 resize-none"
              autoFocus
            />
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 border-zinc-200" onClick={() => setReplyId(null)}>Cancel</Button>
              <Button
                className="flex-1 bg-zinc-900 hover:bg-zinc-800"
                onClick={handleReply}
                disabled={replying || !replyText.trim()}
              >
                {replying ? "Sending..." : "Send Reply"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ==================== BANNERS ====================
function BannersSection() {
  const queryClient = useQueryClient();
  const { data: banners = [], isLoading } = useGetBanners();
  const { mutate: createBanner, isPending: creating } = useCreateBanner();
  const { mutate: updateBanner, isPending: updating } = useUpdateBanner();
  const { mutate: deleteBanner } = useDeleteBanner();
  const [showForm, setShowForm] = useState(false);
  const [editBanner, setEditBanner] = useState<any>(null);

  const [bannerImage, setBannerImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { title: "", subtitle: "", link: "/" },
  });

  useEffect(() => {
    if (showForm && editBanner) {
      reset({ title: editBanner.title, subtitle: editBanner.subtitle, link: editBanner.link });
      setBannerImage(editBanner.image || "");
    } else if (showForm) {
      reset({ title: "", subtitle: "", link: "/" });
      setBannerImage("");
    }
  }, [showForm, editBanner, reset]);

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImage(file);
      setBannerImage(url);
    } catch {
      alert("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = (data: any) => {
    if (!bannerImage) { alert("Please upload a banner image."); return; }
    const payload = { title: data.title, subtitle: data.subtitle, image: bannerImage, link: data.link, active: true, sortOrder: banners.length };
    if (editBanner) {
      updateBanner({ id: editBanner.id, data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetBannersQueryKey() }); setShowForm(false); setEditBanner(null); }
      });
    } else {
      createBanner({ data: payload }, {
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetBannersQueryKey() }); setShowForm(false); }
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Banners</h2>
          <p className="text-sm text-zinc-500">{banners.length} banner{banners.length !== 1 ? "s" : ""}</p>
        </div>
        <Button onClick={() => { setEditBanner(null); setShowForm(true); }} className="bg-zinc-900 hover:bg-zinc-800 gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Banner
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <RefreshCw className="w-5 h-5 animate-spin text-zinc-400" />
        </div>
      ) : banners.length === 0 ? (
        <EmptyState icon={ImageIcon} title="No banners" desc="Add banners to display on the homepage carousel." />
      ) : (
        <div className="space-y-3">
          {banners.map((b) => (
            <div key={b.id} className="bg-white rounded-xl border border-zinc-200 flex items-center gap-4 p-4">
              <div className="w-24 h-14 rounded-lg overflow-hidden bg-zinc-100 flex-shrink-0">
                <img src={b.image} alt={b.title} className="w-full h-full object-cover" loading="lazy" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-zinc-900 truncate">{b.title || "Untitled Banner"}</p>
                <p className="text-xs text-zinc-500 truncate">{b.subtitle}</p>
                <p className="text-xs text-zinc-400">Link: {b.link}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={() => { setEditBanner(b); setShowForm(true); }}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:text-zinc-900 transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteBanner({ id: b.id }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetBannersQueryKey() }) })}
                  className="w-8 h-8 flex items-center justify-center rounded-lg border border-zinc-200 text-zinc-400 hover:text-red-600 hover:border-red-200 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={(v) => { if (!v) { setShowForm(false); setEditBanner(null); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold">{editBanner ? "Edit Banner" : "Add Banner"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-medium text-zinc-600 block mb-1.5">Banner Image *</label>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageFile} />
              {bannerImage ? (
                <div className="relative rounded-lg overflow-hidden border border-zinc-200 aspect-[16/6] group">
                  <img src={bannerImage} alt="Banner" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button type="button" onClick={() => fileRef.current?.click()} className="px-3 py-1.5 bg-white rounded-lg text-xs font-medium text-zinc-900">Replace</button>
                    <button type="button" onClick={() => setBannerImage("")} className="px-3 py-1.5 bg-white rounded-lg text-xs font-medium text-red-600">Remove</button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="w-full aspect-[16/6] rounded-lg border-2 border-dashed border-zinc-300 hover:border-zinc-500 transition-colors flex flex-col items-center justify-center gap-2 text-zinc-400"
                >
                  {uploading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <><Upload className="w-5 h-5" /><span className="text-xs">Click to upload banner image</span></>}
                </button>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600">Title</label>
              <Input {...register("title")} placeholder="e.g. The New Collection" className="border-zinc-200 h-9" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600">Subtitle</label>
              <Input {...register("subtitle")} placeholder="e.g. Minimal. Bold. Essential." className="border-zinc-200 h-9" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-600">Link</label>
              <Input {...register("link")} placeholder="/" className="border-zinc-200 h-9" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1 border-zinc-200" onClick={() => { setShowForm(false); setEditBanner(null); }}>Cancel</Button>
              <Button type="submit" disabled={creating || updating} className="flex-1 bg-zinc-900 hover:bg-zinc-800">
                {creating || updating ? "Saving..." : editBanner ? "Update" : "Add Banner"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmptyState({ icon: Icon, title, desc }: { icon: React.ElementType; title: string; desc: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 bg-zinc-100 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="w-7 h-7 text-zinc-400" />
      </div>
      <p className="font-semibold text-zinc-900 mb-1">{title}</p>
      <p className="text-sm text-zinc-500 max-w-xs">{desc}</p>
    </div>
  );
}
