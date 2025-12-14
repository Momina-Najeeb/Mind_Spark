import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Send, Sparkles, User, Loader2 } from "lucide-react";
import { getUserId, getStoredUser } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";

interface Message {
  role: "user" | "bot";
  content: string;
}

export default function ChatPage() {
  const [, setLocation] = useLocation();
  const userId = getUserId();
  const user = getStoredUser();
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "bot",
      content: `Hello${user?.userName ? ` ${user.userName}` : ""}! I'm your AI course advisor at MindSpark. I can help you discover courses based on your interests, academic strengths, and learning preferences. What would you like to learn about?`,
    },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!userId) {
      setLocation("/");
    }
  }, [userId, setLocation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const chatMutation = useMutation({
    mutationFn: async (message: string) => {
      const response = await apiRequest("POST", "/api/chat", { userId, message });
      return response.json();
    },
    onSuccess: (data) => {
      setMessages((prev) => [...prev, { role: "bot", content: data.reply }]);
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: "I'm sorry, I encountered an error. Please try again." },
      ]);
    },
  });

  const handleSend = () => {
    if (!input.trim() || chatMutation.isPending) return;
    
    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    chatMutation.mutate(userMessage);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!userId) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-50 flex flex-col">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-100/30 via-transparent to-transparent" />
      <Navbar />
      
      <main className="relative z-10 flex-1 flex flex-col pt-20 pb-4 px-4 md:px-8 max-w-4xl mx-auto w-full">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground" data-testid="text-title">
            AI Course Advisor
          </h1>
          <p className="text-foreground/60">
            Get personalized course recommendations based on your profile
          </p>
        </div>

        <GlassCard className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4" data-testid="chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex gap-3",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "bot" && (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-foreground" />
                  </div>
                )}
                <div
                  className={cn(
                    "max-w-[80%] px-4 py-3 rounded-2xl",
                    message.role === "user"
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 rounded-tr-sm text-foreground"
                      : "bg-card rounded-tl-sm text-foreground/90"
                  )}
                  data-testid={`message-${message.role}-${index}`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>
                </div>
                {message.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-foreground" />
                  </div>
                )}
              </div>
            ))}
            
            {chatMutation.isPending && (
              <div className="flex gap-3 justify-start">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-foreground" />
                </div>
                <div className="bg-card rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex gap-2">
                    <Skeleton className="w-2 h-2 rounded-full bg-white/40 animate-pulse" />
                    <Skeleton className="w-2 h-2 rounded-full bg-white/40 animate-pulse delay-150" />
                    <Skeleton className="w-2 h-2 rounded-full bg-white/40 animate-pulse delay-300" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-border">
            <div className="flex gap-3">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about courses, learning paths, or career advice..."
                className="flex-1 min-h-[48px] max-h-32 bg-card/50 border-border text-foreground placeholder:text-foreground/40 resize-none"
                data-testid="input-message"
              />
              <Button
                onClick={handleSend}
                disabled={!input.trim() || chatMutation.isPending}
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400"
                size="icon"
                data-testid="button-send"
              >
                {chatMutation.isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </GlassCard>
      </main>
    </div>
  );
}
