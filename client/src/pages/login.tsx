import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/glass-card";
import { ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import mindsparkLogo from "@assets/image_1765644440585.png";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.learningPreference) {
        setLocation("/dashboard");
      } else {
        setLocation("/onboarding");
      }
    }
  }, [isAuthenticated, user, setLocation]);

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />
      
      <GlassCard className="w-full max-w-md p-8 relative z-10">
        <div className="text-center mb-8">
          <img 
            src={mindsparkLogo} 
            alt="MindSpark" 
            className="w-24 h-24 object-contain mx-auto mb-4"
          />
          <h1 className="text-3xl font-bold text-white mb-2" data-testid="text-title">
            Welcome to MindSpark
          </h1>
          <p className="text-white/60" data-testid="text-subtitle">
            Personalized learning, powered by AI
          </p>
        </div>

        <div className="space-y-6">
          <Button
            onClick={handleLogin}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-semibold shadow-lg transition-all duration-300"
            data-testid="button-login"
          >
            Sign in with Replit
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>

        <p className="text-center text-white/40 text-sm mt-6">
          Secure authentication powered by Replit
        </p>
      </GlassCard>
    </div>
  );
}
