import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { GlassCard } from "@/components/glass-card";
import { 
  Video, 
  BookOpen, 
  Layers, 
  Shuffle, 
  ArrowRight, 
  Loader2,
  Sparkles 
} from "lucide-react";
import { getStoredUser, setStoredUser, getUserId } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const learningOptions = [
  {
    id: "video",
    title: "Video Lectures",
    description: "Learn through engaging video content and visual explanations",
    icon: Video,
    gradient: "from-red-500 to-orange-500",
  },
  {
    id: "notes",
    title: "Reading Notes",
    description: "Study with comprehensive written materials and documentation",
    icon: BookOpen,
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    id: "flashcards",
    title: "Flashcards",
    description: "Master concepts through spaced repetition and quick reviews",
    icon: Layers,
    gradient: "from-green-500 to-emerald-500",
  },
  {
    id: "mixed",
    title: "Mixed Learning",
    description: "Combine all methods for a comprehensive learning experience",
    icon: Shuffle,
    gradient: "from-purple-500 to-pink-500",
  },
];

export default function OnboardingPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [selected, setSelected] = useState<string | null>(null);

  const preferenceMutation = useMutation({
    mutationFn: async (preference: string) => {
      const userId = getUserId();
      const response = await apiRequest("PUT", "/api/user/preference", { learningPreference: preference }, {
        headers: { "x-user-id": userId || "" },
      });
      return response.json();
    },
    onSuccess: () => {
      const user = getStoredUser();
      if (user && selected) {
        setStoredUser({ ...user, learningPreference: selected });
      }
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast({
        title: "Failed to save preference",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleContinue = () => {
    if (!selected) {
      toast({
        title: "Select a learning style",
        description: "Please choose how you prefer to learn",
        variant: "destructive",
      });
      return;
    }
    preferenceMutation.mutate(selected);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />
      
      <div className="w-full max-w-4xl relative z-10">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/30">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3" data-testid="text-title">
            How do you like to learn?
          </h1>
          <p className="text-white/60 text-lg" data-testid="text-subtitle">
            We'll personalize your experience based on your preference
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {learningOptions.map((option) => (
            <GlassCard
              key={option.id}
              hover
              className={cn(
                "p-6 cursor-pointer transition-all duration-300",
                selected === option.id && "ring-2 ring-purple-500 shadow-lg shadow-purple-500/30 bg-white/10"
              )}
              data-testid={`card-${option.id}`}
            >
              <button
                type="button"
                onClick={() => setSelected(option.id)}
                className="w-full text-left"
              >
                <div className={cn(
                  "w-12 h-12 rounded-xl bg-gradient-to-br flex items-center justify-center mb-4",
                  option.gradient
                )}>
                  <option.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {option.title}
                </h3>
                <p className="text-white/60">
                  {option.description}
                </p>
              </button>
            </GlassCard>
          ))}
        </div>

        <div className="flex justify-center">
          <Button
            onClick={handleContinue}
            disabled={!selected || preferenceMutation.isPending}
            className="px-8 py-6 text-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-semibold shadow-lg hover:shadow-purple-500/30 transition-all duration-300"
            data-testid="button-continue"
          >
            {preferenceMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Go to Dashboard
                <ArrowRight className="w-5 h-5 ml-2" />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
