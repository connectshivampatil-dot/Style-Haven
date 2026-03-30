import { useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { useGetProduct, useCreateOrder } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { useUser } from "@/hooks/use-user";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShieldCheck } from "lucide-react";

const orderSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerAddress: z.string().min(10, "Complete address required"),
  customerPincode: z.string().min(6, "Valid 6-digit pincode required"),
});

type OrderFormData = z.infer<typeof orderSchema>;

export default function OrderForm() {
  const [, params] = useRoute("/order/:id");
  const [, setLocation] = useLocation();
  const productId = parseInt(params?.id || "0");
  const { user, isLoggedIn } = useUser();

  const urlParams = new URLSearchParams(window.location.search);
  const size = urlParams.get("size") || "";

  const { data: product, isLoading: productLoading } = useGetProduct(productId);
  const { mutate: createOrder, isPending } = useCreateOrder();

  useEffect(() => {
    if (!isLoggedIn) {
      setLocation(`/login?redirect=/order/${productId}${size ? `?size=${size}` : ""}`);
    }
  }, [isLoggedIn, productId, size, setLocation]);

  const { register, handleSubmit, formState: { errors } } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerName: user?.name || "",
    }
  });

  const onSubmit = (data: OrderFormData) => {
    if (!product || !size || !user) return;

    createOrder(
      {
        data: {
          productId: product.id,
          productName: product.name,
          productPrice: product.price,
          userMobile: user.mobile,
          selectedSize: size,
          customerName: data.customerName,
          customerPhone: user.mobile,
          customerAddress: data.customerAddress,
          customerPincode: data.customerPincode,
        }
      },
      {
        onSuccess: (order) => {
          setLocation(`/payment/${order.orderId}`);
        },
        onError: () => {
          alert("Failed to create order. Please try again.");
        }
      }
    );
  };

  if (!isLoggedIn) return null;
  if (productLoading) return <Layout><div className="p-24 text-center">Loading...</div></Layout>;
  if (!product || !size) return <Layout><div className="p-24 text-center">Invalid request. Return to product.</div></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-12 md:py-24">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-serif uppercase tracking-wider mb-2">Checkout</h1>
          <p className="text-muted-foreground">Complete your shipping details to proceed.</p>
        </div>

        {/* Logged in as banner */}
        <div className="flex items-center gap-3 bg-secondary/60 border border-border rounded-xl px-5 py-3 mb-8 text-sm">
          <ShieldCheck className="w-4 h-4 text-green-600 flex-shrink-0" />
          <span>
            Ordering as <span className="font-semibold">{user?.name}</span>
            {" "}·{" "}
            <span className="text-muted-foreground">+91 {user?.mobile}</span>
          </span>
        </div>

        <div className="flex flex-col-reverse lg:flex-row gap-12">
          {/* Form */}
          <div className="w-full lg:w-3/5">
            <div className="bg-card p-6 md:p-8 rounded-xl shadow-sm border border-border">
              <h2 className="text-xl font-serif uppercase tracking-wider mb-6 pb-4 border-b">Shipping Information</h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="customerName" className="text-xs uppercase tracking-wider">Full Name</Label>
                  <Input
                    id="customerName"
                    placeholder="Aarav Sharma"
                    className="rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary"
                    {...register("customerName")}
                  />
                  {errors.customerName && <p className="text-destructive text-xs">{errors.customerName.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label className="text-xs uppercase tracking-wider">Mobile Number</Label>
                  <div className="text-sm text-muted-foreground py-2 border-b border-border">
                    +91 {user?.mobile}
                    <span className="ml-2 text-xs text-green-600">(from your account)</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customerAddress" className="text-xs uppercase tracking-wider">Complete Address</Label>
                  <Textarea
                    id="customerAddress"
                    placeholder="House/Flat No, Street, Landmark, City"
                    className="rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary min-h-[80px]"
                    {...register("customerAddress")}
                  />
                  {errors.customerAddress && <p className="text-destructive text-xs">{errors.customerAddress.message}</p>}
                </div>

                <div className="space-y-2 w-full md:w-1/2">
                  <Label htmlFor="customerPincode" className="text-xs uppercase tracking-wider">Pincode</Label>
                  <Input
                    id="customerPincode"
                    placeholder="110001"
                    className="rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary"
                    {...register("customerPincode")}
                  />
                  {errors.customerPincode && <p className="text-destructive text-xs">{errors.customerPincode.message}</p>}
                </div>

                <div className="pt-8">
                  <Button
                    type="submit"
                    disabled={isPending}
                    className="w-full py-6 rounded-none uppercase tracking-widest text-sm"
                  >
                    {isPending ? "Processing..." : "Proceed to Payment"}
                  </Button>
                </div>
              </form>
            </div>
          </div>

          {/* Order Summary */}
          <div className="w-full lg:w-2/5">
            <div className="bg-secondary/50 p-6 md:p-8 rounded-xl">
              <h2 className="text-xl font-serif uppercase tracking-wider mb-6 pb-4 border-b border-border/50">Order Summary</h2>

              <div className="flex gap-4 mb-6">
                <div className="w-20 h-24 bg-card rounded overflow-hidden flex-shrink-0">
                  <img src={product.images[0] || `https://picsum.photos/seed/${product.id}/400/500`} alt={product.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="font-medium font-serif">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">Size: {size}</p>
                  </div>
                  <p className="font-medium">₹{product.price.toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-3 text-sm border-t border-border/50 pt-4 mb-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>₹{product.price.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="text-green-600">Free</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-serif border-t border-border/50 pt-4 uppercase tracking-wide">
                <span>Total</span>
                <span>₹{product.price.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
