import { useState } from "react";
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
import { Lock, LogOut, Plus, Edit, Trash2, Package, ShoppingBag } from "lucide-react";
import { format } from "date-fns";

// --- LOGIN VIEW ---
export function AdminLogin() {
  const [password, setPassword] = useState("");
  const { login } = useAdminAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(password);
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
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input 
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="text-center tracking-[0.5em] py-6 text-lg"
              autoFocus
            />
            <Button type="submit" className="w-full py-6 rounded-none uppercase tracking-widest">
              Authenticate
            </Button>
          </form>
        </div>
      </div>
    </Layout>
  );
}

// --- DASHBOARD VIEW ---
export default function AdminDashboard() {
  const { isAdmin, logout } = useAdminAuth();
  const [, setLocation] = useLocation();

  // Redirect if not auth
  if (!isAdmin) {
    setLocation("/admin/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-secondary/20">
      <header className="bg-card border-b border-border sticky top-0 z-40">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <h1 className="font-serif text-xl uppercase tracking-widest font-bold">Maison <span className="text-muted-foreground font-sans font-normal text-sm ml-2">Admin Control</span></h1>
          <Button variant="ghost" size="sm" onClick={logout} className="gap-2 text-muted-foreground hover:text-foreground">
            <LogOut className="w-4 h-4" /> Exit
          </Button>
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
  const { data: orders, isLoading } = useGetOrders();

  if (isLoading) return <div className="p-12 text-center text-muted-foreground">Loading orders...</div>;

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
      <Table>
        <TableHeader className="bg-secondary/50">
          <TableRow>
            <TableHead className="w-[120px]">Order ID</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Product</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders?.map((order) => (
            <TableRow key={order.id}>
              <TableCell className="font-mono text-xs">{order.orderId}</TableCell>
              <TableCell className="text-sm">{format(new Date(order.createdAt), "MMM d, yyyy")}</TableCell>
              <TableCell>
                <p className="font-medium text-sm">{order.customerName}</p>
                <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
              </TableCell>
              <TableCell>
                <p className="text-sm">{order.productName} (Sz: {order.selectedSize})</p>
                <p className="text-xs font-medium">₹{order.productPrice.toLocaleString()}</p>
              </TableCell>
              <TableCell>
                <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                  order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                  order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {order.status}
                </span>
              </TableCell>
              <TableCell className="text-right">
                <EditOrderDialog order={order} />
              </TableCell>
            </TableRow>
          ))}
          {orders?.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No orders found.</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}

function EditOrderDialog({ order }: { order: any }) {
  const [open, setOpen] = useState(false);
  const { mutate: updateOrder, isPending } = useUpdateOrder();
  
  const { register, handleSubmit, setValue } = useForm({
    defaultValues: {
      status: order.status,
      estimatedDelivery: order.estimatedDelivery || "",
      adminNotes: order.adminNotes || ""
    }
  });

  const onSubmit = (data: any) => {
    updateOrder(
      {
        orderId: order.orderId,
        data: {
          status: data.status,
          estimatedDelivery: data.estimatedDelivery || null,
          adminNotes: data.adminNotes || null,
          paymentStatus: order.paymentStatus
        }
      },
      {
        onSuccess: () => {
          setOpen(false);
        }
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1"><Edit className="w-3 h-3"/> Manage</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-serif">Manage Order {order.orderId}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Status</label>
            <Select defaultValue={order.status} onValueChange={(val) => setValue("status", val)}>
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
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
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Estimated Delivery Date</label>
            <Input placeholder="e.g., 25th Oct 2023" {...register("estimatedDelivery")} />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Admin Notes (Visible to Customer)</label>
            <Textarea placeholder="Add a note..." {...register("adminNotes")} />
          </div>

          <div className="pt-4 flex justify-end">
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
  const { data: products, isLoading } = useGetProducts();
  const { mutate: deleteProduct } = useDeleteProduct();

  if (isLoading) return <div className="p-12 text-center text-muted-foreground">Loading products...</div>;

  const handleDelete = (id: number) => {
    if(confirm("Are you sure you want to delete this product?")) {
      deleteProduct({ id });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <ProductFormDialog mode="add" />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products?.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="w-10 h-12 bg-secondary rounded overflow-hidden">
                    <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                  </div>
                </TableCell>
                <TableCell className="font-medium text-sm">{product.name}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{product.category}</TableCell>
                <TableCell className="font-medium">₹{product.price.toLocaleString()}</TableCell>
                <TableCell className="text-right space-x-2">
                  <ProductFormDialog mode="edit" product={product} />
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)} className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {products?.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">No products found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function ProductFormDialog({ mode, product }: { mode: 'add' | 'edit', product?: any }) {
  const [open, setOpen] = useState(false);
  const { mutate: createProduct, isPending: isCreating } = useCreateProduct();
  const { mutate: updateProduct, isPending: isUpdating } = useUpdateProduct();
  const isPending = isCreating || isUpdating;

  const { register, handleSubmit, reset } = useForm({
    defaultValues: product ? {
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description,
      image1: product.images[0] || "",
      image2: product.images[1] || "",
      image3: product.images[2] || ""
    } : {
      name: "", price: "", category: "T-Shirt", description: "", image1: "", image2: "", image3: ""
    }
  });

  const onSubmit = (data: any) => {
    const images = [data.image1, data.image2, data.image3].filter(Boolean);
    const payload = {
      name: data.name,
      price: Number(data.price),
      category: data.category,
      description: data.description,
      images: images.length > 0 ? images : [`https://picsum.photos/seed/${Math.random()}/400/500`]
    };

    if (mode === 'add') {
      createProduct({ data: payload }, { onSuccess: () => { setOpen(false); reset(); }});
    } else {
      updateProduct({ id: product.id, data: payload }, { onSuccess: () => setOpen(false) });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {mode === 'add' 
          ? <Button className="gap-2 rounded-none uppercase tracking-widest text-xs"><Plus className="w-4 h-4" /> Add Product</Button>
          : <Button variant="ghost" size="icon" className="hover:bg-secondary"><Edit className="w-4 h-4" /></Button>
        }
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">{mode === 'add' ? 'Add New Product' : 'Edit Product'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Name</label>
              <Input required {...register("name")} />
            </div>
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Price (₹)</label>
              <Input type="number" required {...register("price")} />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Category</label>
            <Input required {...register("category")} placeholder="e.g. T-Shirt, Pants, Accessories" />
          </div>

          <div className="space-y-2">
            <label className="text-xs uppercase tracking-widest text-muted-foreground font-medium">Description</label>
            <Textarea required className="h-24" {...register("description")} />
          </div>

          <div className="space-y-3 p-4 bg-secondary/30 rounded-lg border border-border">
            <label className="text-xs uppercase tracking-widest font-bold">Image URLs (up to 3)</label>
            <Input placeholder="Image URL 1 (Required)" required {...register("image1")} />
            <Input placeholder="Image URL 2 (Optional)" {...register("image2")} />
            <Input placeholder="Image URL 3 (Optional)" {...register("image3")} />
          </div>

          <div className="pt-4 flex justify-end">
            <Button type="submit" disabled={isPending} className="rounded-none uppercase tracking-widest w-full">
              {isPending ? "Saving..." : mode === 'add' ? "Create Product" : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
