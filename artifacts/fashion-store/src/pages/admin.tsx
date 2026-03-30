import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { 
  useGetProducts, useCreateProduct, useUpdateProduct, useDeleteProduct,
  useGetOrders, useUpdateOrder
} from "@workspace/api-client-react";
import { useAdminAuth } from "@/hooks/use-admin";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { Lock, LogOut, Plus, Edit, Trash2, Package, ShoppingBag, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { getGetProductsQueryKey, getGetOrdersQueryKey } from "@workspace/api-client-react";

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
        setError("Wrong password. Please try again.");
        setIsLoading(false);
      }
    }, 300);
  };

  return (
    <Layout>
      <div className="min-h-[70vh] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-card p-8 rounded-2xl border border-border shadow-xl">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-serif uppercase tracking-wider">Restricted Area</h1>
            <p className="text-sm text-muted-foreground mt-2">Enter admin credentials to proceed</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              className="text-center tracking-[0.5em] py-6 text-lg"
              autoFocus
              autoComplete="current-password"
            />
            {error && (
              <p className="text-destructive text-sm text-center font-medium">{error}</p>
            )}
            <Button
              type="submit"
              className="w-full py-6 rounded-none uppercase tracking-widest"
              disabled={isLoading || !password}
            >
              {isLoading ? "Verifying..." : "Authenticate"}
            </Button>
          </form>
        </div>
      </div>
    </Layout>
  );
}

// --- DASHBOARD VIEW ---
export default function AdminDashboard() {
  const { isAdmin, isLoading, logout } = useAdminAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAdmin) {
      setLocation("/admin/login");
    }
  }, [isAdmin, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-secondary/20">
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <div>
            <h1 className="font-serif text-xl uppercase tracking-widest font-bold">
              Maison <span className="text-muted-foreground font-sans font-normal text-sm ml-2">Admin Panel</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setLocation("/")} className="gap-2 text-muted-foreground hover:text-foreground text-xs">
              ← View Store
            </Button>
            <Button variant="ghost" size="sm" onClick={logout} className="gap-2 text-muted-foreground hover:text-foreground">
              <LogOut className="w-4 h-4" /> Exit
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 md:px-8 py-8">
        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-8 bg-card border border-border">
            <TabsTrigger value="orders" className="uppercase tracking-wider text-xs flex gap-2">
              <Package className="w-3 h-3" /> Orders
            </TabsTrigger>
            <TabsTrigger value="products" className="uppercase tracking-wider text-xs flex gap-2">
              <ShoppingBag className="w-3 h-3" /> Products
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <OrdersTab />
          </TabsContent>
          <TabsContent value="products">
            <ProductsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// --- ORDERS TAB ---
function OrdersTab() {
  const queryClient = useQueryClient();
  const { data: orders, isLoading, isError } = useGetOrders();

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey() });
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-3">
        <RefreshCw className="w-5 h-5 animate-spin" />
        <p>Loading orders...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-12 text-center">
        <p className="text-destructive mb-4">Failed to load orders.</p>
        <Button variant="outline" onClick={handleRefresh}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-sm uppercase tracking-widest font-medium text-muted-foreground">
          All Orders ({orders?.length ?? 0})
        </h2>
        <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-2 text-xs">
          <RefreshCw className="w-3 h-3" /> Refresh
        </Button>
      </div>
      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead className="w-[130px]">Order ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders && orders.length > 0 ? orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-xs font-bold">{order.orderId}</TableCell>
                  <TableCell className="text-sm whitespace-nowrap">
                    {format(new Date(order.createdAt), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-sm">{order.customerName}</p>
                    <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm font-medium">{order.productName}</p>
                    <p className="text-xs text-muted-foreground">Size: {order.selectedSize} · ₹{order.productPrice.toLocaleString()}</p>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs max-w-[160px] truncate" title={order.customerAddress}>{order.customerAddress}</p>
                    <p className="text-xs text-muted-foreground">PIN: {order.customerPincode}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                      order.paymentStatus === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {order.paymentStatus}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <EditOrderDialog order={order} />
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                    No orders yet. They will appear here once customers place orders.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Delivered: "bg-green-100 text-green-800",
    Shipped: "bg-blue-100 text-blue-800",
    Confirmed: "bg-purple-100 text-purple-800",
    Pending: "bg-yellow-100 text-yellow-800",
  };
  return (
    <span className={`px-2 py-1 text-xs rounded-full font-medium ${colors[status] || "bg-gray-100 text-gray-800"}`}>
      {status}
    </span>
  );
}

function EditOrderDialog({ order }: { order: any }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { mutate: updateOrder, isPending } = useUpdateOrder();

  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      status: order.status,
      paymentStatus: order.paymentStatus,
      estimatedDelivery: order.estimatedDelivery || "",
      adminNotes: order.adminNotes || "",
    },
  });

  const onSubmit = (data: any) => {
    updateOrder(
      {
        orderId: order.orderId,
        data: {
          status: data.status,
          paymentStatus: data.paymentStatus,
          estimatedDelivery: data.estimatedDelivery || null,
          adminNotes: data.adminNotes || null,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetOrdersQueryKey() });
          setOpen(false);
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1 text-xs">
          <Edit className="w-3 h-3" /> Manage
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="font-serif">Manage Order — {order.orderId}</DialogTitle>
        </DialogHeader>
        <div className="bg-secondary/40 rounded-lg p-4 my-2 text-sm space-y-1">
          <p><span className="text-muted-foreground">Customer:</span> {order.customerName} · {order.customerPhone}</p>
          <p><span className="text-muted-foreground">Product:</span> {order.productName} (Size {order.selectedSize}) · ₹{order.productPrice.toLocaleString()}</p>
          <p><span className="text-muted-foreground">Address:</span> {order.customerAddress}, {order.customerPincode}</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Order Status</label>
              <Select defaultValue={order.status} onValueChange={(val) => setValue("status", val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Confirmed">Confirmed</SelectItem>
                  <SelectItem value="Shipped">Shipped</SelectItem>
                  <SelectItem value="Delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Payment Status</label>
              <Select defaultValue={order.paymentStatus} onValueChange={(val) => setValue("paymentStatus", val)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="Paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Estimated Delivery Date</label>
            <Input placeholder="e.g., 5–7 business days or Apr 10, 2025" {...register("estimatedDelivery")} />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Admin Notes (Visible to Customer)</label>
            <Textarea
              placeholder="Add a note for the customer..."
              className="h-24"
              {...register("adminNotes")}
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="rounded-none uppercase tracking-widest">
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// --- PRODUCTS TAB ---
function ProductsTab() {
  const queryClient = useQueryClient();
  const { data: products, isLoading, isError } = useGetProducts({});
  const { mutate: deleteProduct } = useDeleteProduct();

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      deleteProduct({ id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey({}) });
        }
      });
    }
  };

  if (isLoading) {
    return (
      <div className="p-12 text-center text-muted-foreground flex flex-col items-center gap-3">
        <RefreshCw className="w-5 h-5 animate-spin" />
        <p>Loading products...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-12 text-center">
        <p className="text-destructive mb-4">Failed to load products.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-sm uppercase tracking-widest font-medium text-muted-foreground">
          All Products ({products?.length ?? 0})
        </h2>
        <ProductFormDialog mode="add" />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-secondary/50">
              <TableRow>
                <TableHead className="w-16">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Images</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products && products.length > 0 ? products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="w-10 h-12 bg-secondary rounded overflow-hidden">
                      {product.images[0] ? (
                        <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No img</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-sm">{product.name}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]">{product.description}</p>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{product.category}</TableCell>
                  <TableCell className="font-medium text-sm">₹{product.price.toLocaleString()}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">{product.images.length} image{product.images.length !== 1 ? "s" : ""}</TableCell>
                  <TableCell className="text-right space-x-1">
                    <ProductFormDialog mode="edit" product={product} />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(product.id)}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 w-8"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No products found. Add your first product above.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

function ProductFormDialog({ mode, product }: { mode: "add" | "edit"; product?: any }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { mutate: createProduct, isPending: isCreating } = useCreateProduct();
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct();
  const isPending = isCreating || isUpdating;

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: product
      ? {
          name: product.name,
          price: String(product.price),
          category: product.category,
          description: product.description,
          image1: product.images[0] || "",
          image2: product.images[1] || "",
          image3: product.images[2] || "",
        }
      : { name: "", price: "", category: "T-Shirt", description: "", image1: "", image2: "", image3: "" },
  });

  const onSubmit = (data: any) => {
    const images = [data.image1, data.image2, data.image3].filter(Boolean);
    const payload = {
      name: data.name,
      price: Number(data.price),
      category: data.category,
      description: data.description,
      images: images.length > 0 ? images : [`https://picsum.photos/seed/${Date.now()}/400/500`],
    };

    if (mode === "add") {
      createProduct({ data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey({}) });
          setOpen(false);
          reset();
        },
      });
    } else {
      updateProduct({ id: product.id, data: payload }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey({}) });
          setOpen(false);
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {mode === "add" ? (
          <Button className="gap-2 rounded-none uppercase tracking-widest text-xs">
            <Plus className="w-4 h-4" /> Add Product
          </Button>
        ) : (
          <Button variant="ghost" size="icon" className="hover:bg-secondary h-8 w-8">
            <Edit className="w-4 h-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {mode === "add" ? "Add New Product" : "Edit Product"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Product Name *</label>
              <Input required {...register("name")} placeholder="e.g. Classic White Tee" />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Price (₹) *</label>
              <Input type="number" min="0" step="1" required {...register("price")} placeholder="999" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Category *</label>
            <Input required {...register("category")} placeholder="e.g. T-Shirt, Pants, Trousers" />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Description *</label>
            <Textarea required className="h-24" {...register("description")} placeholder="Describe the product..." />
          </div>

          <div className="space-y-3 p-4 bg-secondary/30 rounded-lg border border-border">
            <label className="text-xs uppercase tracking-widest font-bold block">Image URLs (up to 3)</label>
            <p className="text-xs text-muted-foreground -mt-1">Use direct image URLs. You can use picsum.photos for placeholders.</p>
            <Input required placeholder="Image URL 1 (Required)" {...register("image1")} />
            <Input placeholder="Image URL 2 (Optional)" {...register("image2")} />
            <Input placeholder="Image URL 3 (Optional)" {...register("image3")} />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={isPending} className="rounded-none uppercase tracking-widest">
              {isPending ? "Saving..." : mode === "add" ? "Create Product" : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
