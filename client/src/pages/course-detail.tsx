import { useEffect, useState } from "react";
import { useLocation, useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, 
  Play, 
  BookOpen, 
  Layers,
  PlayCircle,
  FileText,
  Brain
} from "lucide-react";
import { getUserId } from "@/lib/auth";
import type { Course, CourseLevelResource, Flashcard } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

function ContentCard({ 
  type, 
  title, 
  description 
}: { 
  type: string; 
  title: string; 
  description?: string;
}) {
  const getIcon = () => {
    switch (type) {
      case "video":
        return <PlayCircle className="w-8 h-8 text-amber-400" />;
      case "note":
        return <FileText className="w-8 h-8 text-blue-400" />;
      case "flashcard":
        return <Brain className="w-8 h-8 text-green-400" />;
      default:
        return <BookOpen className="w-8 h-8 text-foreground/60" />;
    }
  };

  const getTypeLabel = () => {
    switch (type) {
      case "video":
        return "Video Lecture";
      case "note":
        return "Reading Notes";
      case "flashcard":
        return "Flashcard";
      default:
        return "Content";
    }
  };

  return (
    <GlassCard className="p-6 hover-elevate cursor-pointer" data-testid={`content-${type}-${title.replace(/\s+/g, '-').toLowerCase()}`}>
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-card/50">
          {getIcon()}
        </div>
        <div className="flex-1">
          <Badge variant="secondary" className="mb-2 bg-card text-foreground/70 border-0">
            {getTypeLabel()}
          </Badge>
          <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
          {description && (
            <p className="text-foreground/60 text-sm">{description}</p>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

export default function CourseDetailPage() {
  const [, setLocation] = useLocation();
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;
  const userId = getUserId();
  const { toast } = useToast();
  const [selectedLevel, setSelectedLevel] = useState<"beginner" | "intermediate" | "advanced">("beginner");

  useEffect(() => {
    if (!userId) {
      setLocation("/");
    }
  }, [userId, setLocation]);

  const { data: course, isLoading } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${courseId}`);
      if (!response.ok) throw new Error("Failed to fetch course");
      return response.json();
    },
    enabled: !!courseId,
  });

  const { data: resources } = useQuery<CourseLevelResource[]>({
    queryKey: ["/api/courses", courseId, "resources"],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${courseId}/resources`);
      if (!response.ok) throw new Error("Failed to fetch course resources");
      return response.json();
    },
    enabled: !!courseId,
  });

  const {
    data: flashcardsData,
    isLoading: flashcardsLoading,
    refetch: refetchFlashcards,
  } = useQuery<Flashcard[]>({
    queryKey: ["/api/courses", courseId, "flashcards", selectedLevel],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${courseId}/flashcards?level=${selectedLevel}`);
      if (!response.ok) throw new Error("Failed to fetch flashcards");
      return response.json();
    },
    enabled: !!courseId,
  });

  const generateFlashcardsMutation = useMutation({
    mutationFn: async () => {
      const levelResource = (resources || []).find((r) => r.level === selectedLevel);
      const source: "notes" | "video" = levelResource?.notesUrl || levelResource?.notesText ? "notes" : "video";

      const response = await apiRequest("POST", `/api/courses/${courseId}/flashcards/generate`, {
        level: selectedLevel,
        source,
      });
      return response.json();
    },
    onSuccess: async () => {
      toast({
        title: "Flashcards ready",
        description: "AI-generated flashcards have been created for this level.",
      });
      await refetchFlashcards();
    },
    onError: (error) => {
      toast({
        title: "Failed to generate flashcards",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });

  if (!userId) return null;

  const videos = course?.content?.filter(c => c.type === "video") || [];
  const notes = course?.content?.filter(c => c.type === "note") || [];
  const flashcardsContent = course?.content?.filter(c => c.type === "flashcard") || [];

  const levelResource = (resources || []).find((r) => r.level === selectedLevel);
  const levelFlashcards = flashcardsData || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-50">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-100/30 via-transparent to-transparent" />
      <Navbar />
      
      <main className="relative z-10 container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="text-foreground/70 mb-4" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4 bg-card" />
            <Skeleton className="h-6 w-full bg-card" />
            <Skeleton className="h-64 w-full bg-card" />
          </div>
        ) : course ? (
          <>
            <GlassCard className="p-8 mb-8">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex-1">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
                    style={{ backgroundColor: (course.iconColor || "#8b5cf6") + "20" }}
                  >
                    <BookOpen className="w-8 h-8" style={{ color: course.iconColor || "#8b5cf6" }} />
                  </div>
                  <h1 className="text-3xl font-bold text-foreground mb-3" data-testid="text-course-title">
                    {course.title}
                  </h1>
                  <p className="text-foreground/70 text-lg mb-4" data-testid="text-course-description">
                    {course.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(course.tags || []).map((tag, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="bg-amber-500/20 text-foreground border-0"
                      >
                        {tag}
                      </Badge>
                    ))}
                    <Badge variant="outline" className="text-foreground/60 border-border">
                      {course.level}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <Button
                    onClick={() => setLocation(`/quiz/${course.id}`)}
                    className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-foreground"
                    data-testid="button-start-quiz"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Take Quiz
                  </Button>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6 mb-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-foreground/60">Course Level</p>
                  <p className="text-lg font-semibold text-foreground">{selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)}</p>
                </div>
                <div className="inline-flex rounded-full bg-card/60 p-1 text-xs font-medium">
                  {(["beginner", "intermediate", "advanced"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      className={`px-4 py-1 rounded-full transition-colors ${
                        selectedLevel === level
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 text-foreground"
                          : "text-foreground/70"
                      }`}
                      onClick={() => setSelectedLevel(level)}
                    >
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm text-foreground/60 flex-1">
                  Watch the lecture or open the notes for the selected level.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    className="border-border text-foreground"
                    disabled={!levelResource?.youtubeUrl}
                    onClick={() => {
                      if (levelResource?.youtubeUrl) {
                        window.open(levelResource.youtubeUrl, "_blank", "noopener,noreferrer");
                      }
                    }}
                  >
                    <PlayCircle className="w-4 h-4 mr-2" />
                    Watch Lecture
                  </Button>
                  <Button
                    variant="outline"
                    className="border-border text-foreground"
                    disabled={!levelResource?.notesUrl}
                    onClick={() => {
                      if (levelResource?.notesUrl) {
                        window.open(levelResource.notesUrl, "_blank", "noopener,noreferrer");
                      }
                    }}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Open Notes
                  </Button>
                </div>
              </div>
            </GlassCard>

            <Tabs defaultValue="all" className="space-y-6">
              <TabsList className="bg-card/50 border border-border">
                <TabsTrigger value="all" className="data-[state=active]:bg-amber-600" data-testid="tab-all">
                  <Layers className="w-4 h-4 mr-2" />
                  All Content
                </TabsTrigger>
                <TabsTrigger value="videos" className="data-[state=active]:bg-amber-600" data-testid="tab-videos">
                  <PlayCircle className="w-4 h-4 mr-2" />
                  Videos ({videos.length})
                </TabsTrigger>
                <TabsTrigger value="notes" className="data-[state=active]:bg-amber-600" data-testid="tab-notes">
                  <FileText className="w-4 h-4 mr-2" />
                  Notes ({notes.length})
                </TabsTrigger>
                <TabsTrigger value="flashcards" className="data-[state=active]:bg-amber-600" data-testid="tab-flashcards">
                  <Brain className="w-4 h-4 mr-2" />
                  Flashcards
                </TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4">
                {(course.content || []).length === 0 ? (
                  <GlassCard className="p-8 text-center">
                    <BookOpen className="w-12 h-12 text-foreground/40 mx-auto mb-4" />
                    <p className="text-foreground/60">No content available for this course yet.</p>
                  </GlassCard>
                ) : (
                  (course.content || []).map((content, index) => (
                    <ContentCard
                      key={index}
                      type={content.type}
                      title={content.title}
                      description={content.description || content.text}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="videos" className="space-y-4">
                {videos.length === 0 ? (
                  <GlassCard className="p-8 text-center">
                    <PlayCircle className="w-12 h-12 text-foreground/40 mx-auto mb-4" />
                    <p className="text-foreground/60">No video lectures available.</p>
                  </GlassCard>
                ) : (
                  videos.map((content, index) => (
                    <ContentCard
                      key={index}
                      type={content.type}
                      title={content.title}
                      description={content.description || content.text}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="notes" className="space-y-4">
                {notes.length === 0 ? (
                  <GlassCard className="p-8 text-center">
                    <FileText className="w-12 h-12 text-foreground/40 mx-auto mb-4" />
                    <p className="text-foreground/60">No reading notes available.</p>
                  </GlassCard>
                ) : (
                  notes.map((content, index) => (
                    <ContentCard
                      key={index}
                      type={content.type}
                      title={content.title}
                      description={content.description || content.text}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="flashcards" className="space-y-4">
                <GlassCard className="p-6 flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm text-foreground/60">AI Flashcards</p>
                      <p className="text-lg font-semibold text-foreground">
                        {selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} level
                      </p>
                    </div>
                    <Button
                      onClick={() => generateFlashcardsMutation.mutate()}
                      disabled={generateFlashcardsMutation.isPending}
                      className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-foreground"
                    >
                      {generateFlashcardsMutation.isPending ? (
                        <span>Generating...</span>
                      ) : (
                        <span>{levelFlashcards.length > 0 ? "Regenerate Flashcards" : "Generate Flashcards"}</span>
                      )}
                    </Button>
                  </div>

                  {flashcardsLoading ? (
                    <p className="text-sm text-foreground/60">Loading flashcards...</p>
                  ) : levelFlashcards.length === 0 ? (
                    <p className="text-sm text-foreground/60">No flashcards yet for this level. Generate a set to get started.</p>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {levelFlashcards.map((card) => (
                        <GlassCard key={card.id} className="p-4 h-full flex flex-col justify-between">
                          <div>
                            <p className="font-semibold text-foreground mb-2">{card.question}</p>
                            <p className="text-sm text-foreground/70">{card.answer}</p>
                          </div>
                        </GlassCard>
                      ))}
                    </div>
                  )}
                </GlassCard>
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <GlassCard className="p-8 text-center">
            <p className="text-foreground/60">Course not found.</p>
          </GlassCard>
        )}
      </main>
    </div>
  );
}
