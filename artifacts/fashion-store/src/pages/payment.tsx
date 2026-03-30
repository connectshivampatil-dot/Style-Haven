import { useRoute, useLocation } from "wouter";
import { useGetOrder, useUpdateOrder } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { ShieldCheck, CheckCircle2 } from "lucide-react";

export default function Payment() {
  const [, params] = useRoute("/payment/:orderId");
  const [, setLocation] = useLocation();
  const orderId = params?.orderId || "";

  const { data: order, isLoading } = useGetOrder(orderId);
  const { mutate: updateOrder, isPending } = useUpdateOrder();

  if (isLoading) return <Layout><div className="p-24 text-center">Loading payment gateway...</div></Layout>;
  if (!order) return <Layout><div className="p-24 text-center">Order not found.</div></Layout>;

  // UPI configuration
  const upiId = "fashion.store@paytm";
  const merchantName = "Maison Fashion";
  const amount = order.productPrice;
  
  const phonePeLink = `phonepe://pay?pa=${upiId}&pn=${merchantName}&am=${amount}&cu=INR`;
  const paytmLink = `paytmmp://pay?pa=${upiId}&pn=${merchantName}&am=${amount}&cu=INR`;

  const handlePaymentComplete = () => {
    updateOrder(
      {
        orderId: order.orderId,
        data: { paymentStatus: "Paid", status: "Confirmed" }
      },
      {
        onSuccess: () => {
          setLocation(`/confirmation/${order.orderId}`);
        }
      }
    );
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary text-primary mb-6">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-serif uppercase tracking-wider mb-2">Secure UPI Payment</h1>
          <p className="text-muted-foreground">Order ID: {order.orderId}</p>
        </div>

        <div className="bg-card shadow-xl shadow-black/5 rounded-2xl overflow-hidden border border-border/50">
          <div className="bg-primary text-primary-foreground p-8 text-center">
            <p className="text-sm uppercase tracking-widest text-primary-foreground/70 mb-2">Amount to Pay</p>
            <p className="text-5xl font-light font-serif">₹{amount.toLocaleString()}</p>
          </div>

          <div className="p-8 md:p-12">
            <h3 className="text-center font-medium mb-8 text-lg uppercase tracking-wider">Select Payment App</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
              <a 
                href={phonePeLink}
                className="flex items-center justify-center gap-3 p-4 rounded-xl border-2 border-border hover:border-[#5f259f] hover:bg-[#5f259f]/5 transition-all text-lg font-medium"
              >
                Pay via PhonePe
              </a>
              <a 
                href={paytmLink}
                className="flex items-center justify-center gap-3 p-4 rounded-xl border-2 border-border hover:border-[#002970] hover:bg-[#002970]/5 transition-all text-lg font-medium"
              >
                Pay via Paytm
              </a>
            </div>

            <div className="bg-secondary/50 rounded-lg p-6 text-center mb-12">
              <p className="text-sm text-muted-foreground mb-2">Or scan QR / Use UPI ID directly:</p>
              <p className="font-mono text-lg font-medium">{upiId}</p>
            </div>

            <div className="border-t border-border pt-8 text-center">
              <p className="text-sm text-muted-foreground mb-6">
                After completing the payment on your UPI app, click the button below to confirm your order.
              </p>
              <Button 
                onClick={handlePaymentComplete}
                disabled={isPending}
                size="lg"
                className="w-full md:w-auto px-12 py-6 rounded-full uppercase tracking-widest text-sm flex items-center gap-2 mx-auto"
              >
                {isPending ? "Confirming..." : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    I Have Completed Payment
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
