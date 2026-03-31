import { useState, useEffect } from "react";
import { useGetComplaintsByMobile, useCreateComplaint, useMarkComplaintRead } from "@workspace/api-client-react";
import { useUser } from "@/hooks/use-user";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, CheckCircle, ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { getGetComplaintsByMobileQueryKey } from "@workspace/api-client-react";
import { useLocation } from "wouter";

export default function HelpPage() {
  const { user, isLoggedIn } = useUser();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [submitted, setSubmitted] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const { data: complaints = [], isLoading: loadingComplaints, refetch } = useGetComplaintsByMobile(
    user?.mobile || "",
    { query: { enabled: !!user?.mobile } }
  );

  const { mutate: createComplaint, isPending: submitting } = useCreateComplaint();
  const { mutate: markRead } = useMarkComplaintRead();

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { subject: "", message: "" },
  });

  useEffect(() => {
    if (isLoggedIn) {
      refetch();
    }
  }, [isLoggedIn, refetch]);

  const onSubmit = (data: any) => {
    if (!user) return;
    createComplaint({
      data: {
        userMobile: user.mobile,
        userName: user.name,
        subject: data.subject,
        message: data.message,
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetComplaintsByMobileQueryKey(user.mobile) });
        reset();
        setSubmitted(true);
        setTimeout(() => setSubmitted(false), 3000);
      }
    });
  };

  const handleExpand = (complaint: any) => {
    const isOpen = expandedId === complaint.id;
    setExpandedId(isOpen ? null : complaint.id);
    if (!isOpen && complaint.replied && !complaint.readByUser) {
      markRead({ id: complaint.id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetComplaintsByMobileQueryKey(user?.mobile || "") });
        }
      });
    }
  };

  const unreadCount = complaints.filter(c => c.replied && !c.readByUser).length;

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-16 md:py-24">
        <div className="mb-12">
          <h1 className="text-3xl font-serif uppercase tracking-wider mb-3">Help & Support</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Have a question about your order or need assistance? Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        {/* New Message Form */}
        {isLoggedIn ? (
          <div className="bg-card border border-border rounded-xl p-6 md:p-8 mb-10">
            <h2 className="font-serif text-lg uppercase tracking-wider mb-6">Send a Message</h2>
            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg px-4 py-3 mb-5 text-green-800 text-sm"
                >
                  <CheckCircle className="w-4 h-4 flex-shrink-0" />
                  Your message has been sent. We'll get back to you soon.
                </motion.div>
              )}
            </AnimatePresence>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Input
                  {...register("subject", { required: "Subject is required" })}
                  placeholder="Subject — e.g. Wrong size delivered"
                  className="border-border focus-visible:ring-foreground/20"
                />
                {errors.subject && <p className="text-destructive text-xs mt-1">{errors.subject.message as string}</p>}
              </div>
              <div>
                <Textarea
                  {...register("message", { required: "Message is required", minLength: { value: 10, message: "Please write at least 10 characters" } })}
                  placeholder="Describe your issue or question in detail..."
                  className="border-border focus-visible:ring-foreground/20 resize-none h-32"
                />
                {errors.message && <p className="text-destructive text-xs mt-1">{errors.message.message as string}</p>}
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="rounded-none uppercase tracking-widest px-8 gap-2"
              >
                {submitting ? (
                  <><RefreshCw className="w-4 h-4 animate-spin" /> Sending...</>
                ) : (
                  <><Send className="w-4 h-4" /> Send Message</>
                )}
              </Button>
            </form>
          </div>
        ) : (
          <div className="bg-card border border-border rounded-xl p-8 mb-10 text-center">
            <MessageSquare className="w-10 h-10 mx-auto text-muted-foreground/30 mb-4" />
            <p className="font-medium mb-2">Sign in to send a message</p>
            <p className="text-sm text-muted-foreground mb-6">You need to be logged in to contact support.</p>
            <Button onClick={() => setLocation("/login?redirect=/help")} className="rounded-none uppercase tracking-widest px-8">
              Sign In
            </Button>
          </div>
        )}

        {/* My Messages History */}
        {isLoggedIn && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <h2 className="font-serif text-lg uppercase tracking-wider">My Messages</h2>
                {unreadCount > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {unreadCount} new {unreadCount === 1 ? "reply" : "replies"}
                  </span>
                )}
              </div>
            </div>

            {loadingComplaints ? (
              <div className="space-y-3">
                {[1, 2].map(i => (
                  <div key={i} className="h-16 bg-secondary rounded-xl animate-pulse" />
                ))}
              </div>
            ) : complaints.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No messages yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {[...complaints].reverse().map((c) => {
                  const isOpen = expandedId === c.id;
                  const hasUnread = c.replied && !c.readByUser;
                  return (
                    <div key={c.id} className={`bg-card border rounded-xl overflow-hidden transition-colors ${hasUnread ? "border-red-200 bg-red-50/30" : "border-border"}`}>
                      <button
                        className="w-full flex items-center justify-between p-5 text-left"
                        onClick={() => handleExpand(c)}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {hasUnread && (
                            <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0" />
                          )}
                          {c.replied && c.readByUser && (
                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          )}
                          {!c.replied && (
                            <div className="w-2 h-2 bg-amber-400 rounded-full flex-shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="font-medium text-sm truncate">{c.subject}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              {format(new Date(c.createdAt), "MMM d, yyyy")}
                              {" · "}
                              {c.replied ? (
                                <span className={hasUnread ? "text-red-600 font-medium" : "text-green-600"}>
                                  {hasUnread ? "New reply" : "Replied"}
                                </span>
                              ) : (
                                <span className="text-amber-600">Awaiting reply</span>
                              )}
                            </p>
                          </div>
                        </div>
                        {isOpen ? <ChevronUp className="w-4 h-4 text-muted-foreground flex-shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />}
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 space-y-4 border-t border-border pt-4">
                              <div>
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Your Message</p>
                                <p className="text-sm leading-relaxed">{c.message}</p>
                              </div>
                              {c.adminReply && (
                                <div className="bg-secondary rounded-lg p-4">
                                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Store Reply</p>
                                  <p className="text-sm leading-relaxed">{c.adminReply}</p>
                                  {c.repliedAt && (
                                    <p className="text-xs text-muted-foreground mt-2">{format(new Date(c.repliedAt), "MMM d, yyyy · h:mm a")}</p>
                                  )}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
