import { useState } from "react";
import { useLocation } from "wouter";
import { useUser } from "@/hooks/use-user";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import { User, Phone, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [errors, setErrors] = useState<{ name?: string; mobile?: string }>({});
  const { login } = useUser();
  const [, setLocation] = useLocation();

  const validate = () => {
    const e: { name?: string; mobile?: string } = {};
    if (name.trim().length < 2) e.name = "Please enter your full name";
    const digits = mobile.replace(/\D/g, "");
    if (digits.length < 10) e.mobile = "Please enter a valid 10-digit mobile number";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const digits = mobile.replace(/\D/g, "");
    login(name.trim(), digits);
    const redirect = new URLSearchParams(window.location.search).get("redirect") || "/";
    setLocation(redirect);
  };

  return (
    <Layout>
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-foreground text-background rounded-full flex items-center justify-center mx-auto mb-6">
              <User className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-serif uppercase tracking-wider mb-3">Sign In</h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Enter your name and mobile number to continue.<br />
              No password needed — your number identifies you.
            </p>
          </div>

          <div className="bg-card border border-border rounded-2xl p-8 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-7">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-xs uppercase tracking-wider font-medium">
                  Full Name
                </Label>
                <Input
                  id="name"
                  placeholder="Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-10 text-base"
                />
                {errors.name && <p className="text-destructive text-xs">{errors.name}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="mobile" className="text-xs uppercase tracking-wider font-medium flex items-center gap-1.5">
                  <Phone className="w-3 h-3" /> Mobile Number
                </Label>
                <Input
                  id="mobile"
                  placeholder="9876543210"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  inputMode="numeric"
                  className="rounded-none border-t-0 border-x-0 border-b border-border bg-transparent px-0 focus-visible:ring-0 focus-visible:border-primary h-10 text-base"
                />
                {errors.mobile && <p className="text-destructive text-xs">{errors.mobile}</p>}
              </div>

              <Button
                type="submit"
                className="w-full py-6 rounded-none uppercase tracking-widest text-sm mt-4 gap-2"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            </form>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6 leading-relaxed">
            Your mobile number is used to link your orders to your account.<br />
            We never share your details with third parties.
          </p>
        </motion.div>
      </div>
    </Layout>
  );
}
