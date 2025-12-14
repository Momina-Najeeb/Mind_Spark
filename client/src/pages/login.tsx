import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlassCard } from "@/components/glass-card";
import { Mail, User, ArrowRight, Loader2, Lock } from "lucide-react";
import { setStoredUser } from "@/lib/auth";
import logoImage from "@assets/image_1765655054243.png";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const signupMutation = useMutation({
    mutationFn: async (data: { name: string; email: string; password: string }) => {
      const response = await apiRequest("POST", "/api/auth/signup", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Account created",
        description: "Your account has been created. Please log in to continue.",
      });
      setMode("login");
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "Please try again";
      const description =
        message.includes("User already exists")
          ? "An account with this email already exists. Please log in instead."
          : message;
      toast({
        title: "Sign-Up failed",
        description,
        variant: "destructive",
      });
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: { email: string; password: string }) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: (data) => {
      setStoredUser({
        userId: data.userId,
        userName: data.name,
        email: data.email,
        learningPreference: data.learningPreference,
      });

      if (data.learningPreference) {
        setLocation("/dashboard");
      } else {
        setLocation("/onboarding");
      }
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "Please try again";
      let description = message;
      if (message.includes("User not found")) {
        description = "User not found, please sign up";
      } else if (message.includes("Invalid credentials")) {
        description = "Invalid credentials";
      }
      toast({
        title: "Login failed",
        description,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password.trim() || (mode === "signup" && !name.trim())) {
      toast({
        title: "Missing information",
        description:
          mode === "signup"
            ? "Please enter your name, email, and password"
            : "Please enter your email and password",
        variant: "destructive",
      });
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Password too short",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }

    if (mode === "signup") {
      signupMutation.mutate({
        name: name.trim(),
        email: trimmedEmail,
        password,
      });
    } else {
      loginMutation.mutate({
        email: trimmedEmail,
        password,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-100/30 via-transparent to-transparent" />
      
      <GlassCard className="w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-6">
          <img src={logoImage} alt="MindSpark E-Learning" className="h-40 w-auto mx-auto mb-4" data-testid="text-title" />
          <div className="inline-flex items-center rounded-full bg-card/60 p-1 text-xs font-medium">
            <button
              type="button"
              className={`px-4 py-1 rounded-full transition-colors ${
                mode === "login" ? "bg-gradient-to-r from-amber-500 to-orange-500 text-foreground" : "text-foreground/70"
              }`}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={`px-4 py-1 rounded-full transition-colors ${
                mode === "signup" ? "bg-gradient-to-r from-amber-500 to-orange-500 text-foreground" : "text-foreground/70"
              }`}
              onClick={() => setMode("signup")}
            >
              Sign Up
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            {mode === "signup" && (
              <>
                <Label htmlFor="name" className="text-foreground/70 text-sm font-medium">
                  Your Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-10 bg-card/50 border-border text-foreground placeholder:text-foreground/40 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                    data-testid="input-name"
                  />
                </div>
              </>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="text-foreground/70 text-sm font-medium">
              Email Address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
              <Input
                id="email"
                type="email"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 bg-card/50 border-border text-foreground placeholder:text-foreground/40 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                data-testid="input-email"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-foreground/70 text-sm font-medium">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 bg-card/50 border-border text-foreground placeholder:text-foreground/40 focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                data-testid="input-password"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loginMutation.isPending || signupMutation.isPending}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-foreground font-semibold shadow-lg hover:shadow-amber-500/30 transition-all duration-300"
            data-testid="button-continue"
          >
            {loginMutation.isPending || signupMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                {mode === "login" ? "Login" : "Sign Up"}
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </form>

        <p className="text-center text-foreground/40 text-sm mt-6">
          {mode === "login"
            ? "Don't have an account? Sign up to get started."
            : "Already have an account? Switch to Login to sign in."}
        </p>
      </GlassCard>
    </div>
  );
}
