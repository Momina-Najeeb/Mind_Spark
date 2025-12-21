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
  Brain,
  X,
} from "lucide-react";
import { getUserId } from "@/lib/auth";
import type { Course, CourseLevelResource, Flashcard } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

function ContentCard({ 
  type, 
  title, 
  description, 
  onClick,
}: { 
  type: string; 
  title: string; 
  description?: string;
  onClick?: () => void;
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
    <GlassCard
      className="p-6 hover-elevate cursor-pointer"
      data-testid={`content-${type}-${title.replace(/\s+/g, '-').toLowerCase()}`}
    >
      <div className="flex items-start gap-4" onClick={onClick}>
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
  const [selectedLevel, setSelectedLevel] = useState<"beginner" | "intermediate">("beginner");
  const [activeTab, setActiveTab] = useState<"all" | "videos" | "notes" | "flashcards">("all");
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);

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

  const getHardcodedYoutubeUrl = (courseTitle?: string, level?: "beginner" | "intermediate") => {
    if (!courseTitle || !level) return "";

    switch (courseTitle) {
      case "Introduction to Python Programming":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=kqtD5dpn9C8";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=_uQrJ0TkZlc&t=491s";
        }
        return "";

      case "Web Development Fundamentals":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=gQojMIhELvM&list=PLoYCgNOIyGAB_8_iq1cL8MVeun7cB6eNc";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=l1EssrLxt7E&list=PLfqMhTWNBTe3H6c9OGXb5_6wcc1Mca52n";
        }
        return "";

      case "Data Science with Python":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=SUsfmh2BSbg";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=mkv5mxYu0Wk";
        }
        return "";

      case "Machine Learning Basics":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=i_LwzRVP7bg&utm_source=chatgpt.com";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=hDKCxebp88A&utm_source=chatgpt.com";
        }
        return "";

      case "Database Design & SQL":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=HXV3zeQKqGY";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=ztHopE5Wnpc";
        }
        return "";

      case "Advanced Mathematics for CS":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=HfACrKJ_Y2w";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=e9hexV2tS7c&list=PLiyVurqwtq0bYubT9oI2IO9El3lPx-ZLh";
        }
        return "";

      case "Mobile App Development":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=yye7rSsiV6k";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=Hf4MJH0jDb4";
        }
        return "";

      case "Cybersecurity Fundamentals":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=5MMoxyK1Y9o";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=lpa8uy4DyMo&list=PL9ooVrP1hQOGPQVeapGsJCktzIO4DtI4_";
        }
        return "";

      case "Cloud Computing with AWS":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=1UrW8kFnFlc";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=NhDYbskXRgc";
        }
        return "";

      case "Algorithms & Data Structures":
        if (level === "beginner") {
          return "https://www.youtube.com/watch?v=8hly31xKli0";
        }
        if (level === "intermediate") {
          return "https://www.youtube.com/watch?v=HtSuA80QTyo";
        }
        return "";

      default:
        return "";
    }
  };

  const getHardcodedNotesUrl = (courseTitle?: string, level?: "beginner" | "intermediate") => {
    if (!courseTitle || !level) return "";

    switch (courseTitle) {
      case "Introduction to Python Programming":
        if (level === "beginner") {
          return "https://www.w3schools.com/python/";
        }
        if (level === "intermediate") {
          return "https://www.geeksforgeeks.org/python/advanced-python-tutorials/";
        }
        return "";

      case "Web Development Fundamentals":
        if (level === "beginner") {
          return "https://www.w3schools.com/html/";
        }
        if (level === "intermediate") {
          return "https://www.geeksforgeeks.org/websites-apps/responsive-web-design/";
        }
        return "";

      case "Data Science with Python":
        if (level === "beginner") {
          return "https://www.programiz.com/python-programming/pandas";
        }
        if (level === "intermediate") {
          return "https://www.tutorialspoint.com/python_data_science/index.htm";
        }
        return "";

      case "Machine Learning Basics":
        if (level === "beginner") {
          return "https://www.geeksforgeeks.org/machine-learning/machine-learning/";
        }
        if (level === "intermediate") {
          return "https://www.geeksforgeeks.org/machine-learning/supervised-unsupervised-learning/";
        }
        return "";

      case "Database Design & SQL":
        if (level === "beginner") {
          return "https://www.w3schools.com/sql/";
        }
        if (level === "intermediate") {
          return "https://www.geeksforgeeks.org/dbms/dbms/";
        }
        return "";

      case "Advanced Mathematics for CS":
        if (level === "beginner") {
          return "https://www.geeksforgeeks.org/maths/linear-algebra/";
        }
        if (level === "intermediate") {
          return "https://www.geeksforgeeks.org/maths/linear-algebra/";
        }
        return "";

      case "Mobile App Development":
        if (level === "beginner") {
          return "https://www.w3schools.com/js/";
        }
        if (level === "intermediate") {
          return "https://www.tutorialspoint.com/articles/index.php";
        }
        return "";

      case "Cybersecurity Fundamentals":
        if (level === "beginner") {
          return "https://www.geeksforgeeks.org/ethical-hacking/cyber-security-tutorial/";
        }
        if (level === "intermediate") {
          return "https://www.tutorialspoint.com/ethical_hacking/index.htm";
        }
        return "";

      case "Cloud Computing with AWS":
        if (level === "beginner") {
          return "https://www.tutorialspoint.com/amazon_web_services/index.htm";
        }
        if (level === "intermediate") {
          return "https://www.geeksforgeeks.org/cloud-computing/architecture-of-cloud-computing/";
        }
        return "";

      case "Algorithms & Data Structures":
        if (level === "beginner") {
          return "https://www.geeksforgeeks.org/dsa/dsa-tutorial-learn-data-structures-and-algorithms/";
        }
        if (level === "intermediate") {
          return "https://www.tutorialspoint.com/design_and_analysis_of_algorithms/index.htm";
        }
        return "";

      default:
        return "";
    }
  };

  const getYoutubeEmbedUrl = (url: string) => {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("youtube.com") && parsed.searchParams.get("v")) {
        return `https://www.youtube.com/embed/${parsed.searchParams.get("v")}`;
      }
      if (parsed.hostname === "youtu.be") {
        return `https://www.youtube.com/embed${parsed.pathname}`;
      }
      return url;
    } catch {
      return url;
    }
  };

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
                  {(["beginner", "intermediate"] as const).map((level) => (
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
              </div>
            </GlassCard>

            {activeVideoUrl && (
              <GlassCard className="p-4 mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-semibold text-foreground">Lecture Player</h2>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-foreground/70"
                    onClick={() => setActiveVideoUrl(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
                  <iframe
                    src={activeVideoUrl}
                    title="Course lecture video"
                    className="absolute top-0 left-0 w-full h-full rounded-lg"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              </GlassCard>
            )}

            <Tabs
              value={activeTab}
              onValueChange={(value) => setActiveTab(value as "all" | "videos" | "notes" | "flashcards")}
              className="space-y-6"
            >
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
                      onClick={() => {
                        if (content.type === "video") {
                          const targetUrl = levelResource?.youtubeUrl || getHardcodedYoutubeUrl(course?.title, selectedLevel);
                          if (targetUrl) {
                            setActiveVideoUrl(getYoutubeEmbedUrl(targetUrl));
                          }
                        } else if (content.type === "note") {
                          const targetUrl = levelResource?.notesUrl || getHardcodedNotesUrl(course?.title, selectedLevel);
                          if (targetUrl) {
                            window.location.href = targetUrl;
                          }
                        }
                      }}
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
                      onClick={() => {
                        const targetUrl = levelResource?.youtubeUrl || getHardcodedYoutubeUrl(course?.title, selectedLevel);
                        if (targetUrl) {
                          setActiveVideoUrl(getYoutubeEmbedUrl(targetUrl));
                        }
                      }}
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
                      onClick={() => {
                        const targetUrl = levelResource?.notesUrl || getHardcodedNotesUrl(course?.title, selectedLevel);
                        if (targetUrl) {
                          window.location.href = targetUrl;
                        }
                      }}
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
