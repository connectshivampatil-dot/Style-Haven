import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Page Imports
import Home from "./pages/home";
import ProductDetail from "./pages/product-detail";
import OrderForm from "./pages/order-form";
import Payment from "./pages/payment";
import OrderConfirmation from "./pages/order-confirmation";
import OrderTracking from "./pages/order-tracking";
import MyOrders from "./pages/my-orders";
import LoginPage from "./pages/login";
import AdminDashboard, { AdminLogin } from "./pages/admin";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      {/* Public Storefront */}
      <Route path="/" component={Home} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/order/:id" component={OrderForm} />
      <Route path="/payment/:orderId" component={Payment} />
      <Route path="/confirmation/:orderId" component={OrderConfirmation} />
      <Route path="/track" component={OrderTracking} />

      {/* User Auth & Account */}
      <Route path="/login" component={LoginPage} />
      <Route path="/my-orders" component={MyOrders} />

      {/* Admin Panel */}
      <Route path="/admin/login" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
