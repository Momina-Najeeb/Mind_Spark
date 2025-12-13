import { useEffect, useState } from "react";
import { useLocation, useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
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
  Loader2
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { Course, CourseContent } from "@shared/schema";

function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s?]+)/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

function VideoPlayer({ 
  url, 
  title, 
  onClose 
}: { 
  url: string; 
  title: string;
  onClose: () => void;
}) {
  const videoId = extractYouTubeId(url);
  
  if (!videoId) {
    return (
      <GlassCard className="p-6">
        <p className="text-white/60">Invalid video URL</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard className="p-4" data-testid="video-player">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onClose}
          className="text-white/60"
          data-testid="button-close-video"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>
      <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-black">
        <iframe
          src={`https://www.youtube.com/embed/${videoId}`}
          title={title}
          className="absolute inset-0 w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          data-testid="youtube-iframe"
        />
      </div>
    </GlassCard>
  );
}

function ContentCard({ 
  content,
  onPlayVideo
}: { 
  content: CourseContent;
  onPlayVideo?: (content: CourseContent) => void;
}) {
  const { type, title, description, text, url } = content;
  
  const getIcon = () => {
    switch (type) {
      case "video":
        return <PlayCircle className="w-8 h-8 text-purple-400" />;
      case "note":
        return <FileText className="w-8 h-8 text-blue-400" />;
      case "flashcard":
        return <Brain className="w-8 h-8 text-green-400" />;
      default:
        return <BookOpen className="w-8 h-8 text-white/60" />;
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

  const handleClick = () => {
    if (type === "video" && url && onPlayVideo) {
      onPlayVideo(content);
    }
  };

  const hasVideo = type === "video" && url && extractYouTubeId(url);

  return (
    <GlassCard 
      className={`p-6 ${hasVideo ? "hover-elevate cursor-pointer" : ""}`} 
      data-testid={`content-${type}-${title.replace(/\s+/g, '-').toLowerCase()}`}
      onClick={handleClick}
    >
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-white/5">
          {getIcon()}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="bg-white/10 text-white/70 border-0">
              {getTypeLabel()}
            </Badge>
            {hasVideo && (
              <Badge variant="secondary" className="bg-purple-500/20 text-purple-300 border-0">
                Click to Play
              </Badge>
            )}
          </div>
          <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
          {(description || text) && (
            <p className="text-white/60 text-sm whitespace-pre-wrap">{description || text}</p>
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
  const { isLoading: authLoading, isAuthenticated } = useAuth();
  const [activeVideo, setActiveVideo] = useState<CourseContent | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    }
  }, [authLoading, isAuthenticated]);

  const { data: course, isLoading } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${courseId}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch course");
      return response.json();
    },
    enabled: !!courseId && isAuthenticated,
  });

  const handlePlayVideo = (content: CourseContent) => {
    setActiveVideo(content);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const videos = course?.content?.filter(c => c.type === "video") || [];
  const notes = course?.content?.filter(c => c.type === "note") || [];
  const flashcards = course?.content?.filter(c => c.type === "flashcard") || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />
      <Navbar />
      
      <main className="relative z-10 container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="text-white/70 mb-4" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-12 w-3/4 bg-white/10" />
            <Skeleton className="h-6 w-full bg-white/10" />
            <Skeleton className="h-64 w-full bg-white/10" />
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
                  <h1 className="text-3xl font-bold text-white mb-3" data-testid="text-course-title">
                    {course.title}
                  </h1>
                  <p className="text-white/70 text-lg mb-4" data-testid="text-course-description">
                    {course.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(course.tags || []).map((tag, index) => (
                      <Badge 
                        key={index} 
                        variant="secondary" 
                        className="bg-purple-500/20 text-purple-300 border-0"
                      >
                        {tag}
                      </Badge>
                    ))}
                    <Badge variant="outline" className="text-white/60 border-white/20">
                      {course.level}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <Button
                    onClick={() => setLocation(`/quiz/${course.id}`)}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white"
                    data-testid="button-start-quiz"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Take Quiz
                  </Button>
                </div>
              </div>
            </GlassCard>

            <Tabs defaultValue="all" className="space-y-6">
              <TabsList className="bg-white/5 border border-white/10">
                <TabsTrigger value="all" className="data-[state=active]:bg-purple-600" data-testid="tab-all">
                  <Layers className="w-4 h-4 mr-2" />
                  All Content
                </TabsTrigger>
                <TabsTrigger value="videos" className="data-[state=active]:bg-purple-600" data-testid="tab-videos">
                  <PlayCircle className="w-4 h-4 mr-2" />
                  Videos ({videos.length})
                </TabsTrigger>
                <TabsTrigger value="notes" className="data-[state=active]:bg-purple-600" data-testid="tab-notes">
                  <FileText className="w-4 h-4 mr-2" />
                  Notes ({notes.length})
                </TabsTrigger>
                <TabsTrigger value="flashcards" className="data-[state=active]:bg-purple-600" data-testid="tab-flashcards">
                  <Brain className="w-4 h-4 mr-2" />
                  Flashcards ({flashcards.length})
                </TabsTrigger>
              </TabsList>

              {activeVideo && activeVideo.url && (
                <div className="mb-6">
                  <VideoPlayer
                    url={activeVideo.url}
                    title={activeVideo.title}
                    onClose={() => setActiveVideo(null)}
                  />
                </div>
              )}

              <TabsContent value="all" className="space-y-4">
                {(course.content || []).length === 0 ? (
                  <GlassCard className="p-8 text-center">
                    <BookOpen className="w-12 h-12 text-white/40 mx-auto mb-4" />
                    <p className="text-white/60">No content available for this course yet.</p>
                  </GlassCard>
                ) : (
                  (course.content || []).map((content, index) => (
                    <ContentCard
                      key={index}
                      content={content}
                      onPlayVideo={handlePlayVideo}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="videos" className="space-y-4">
                {videos.length === 0 ? (
                  <GlassCard className="p-8 text-center">
                    <PlayCircle className="w-12 h-12 text-white/40 mx-auto mb-4" />
                    <p className="text-white/60">No video lectures available.</p>
                  </GlassCard>
                ) : (
                  videos.map((content, index) => (
                    <ContentCard
                      key={index}
                      content={content}
                      onPlayVideo={handlePlayVideo}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="notes" className="space-y-4">
                {notes.length === 0 ? (
                  <GlassCard className="p-8 text-center">
                    <FileText className="w-12 h-12 text-white/40 mx-auto mb-4" />
                    <p className="text-white/60">No reading notes available.</p>
                  </GlassCard>
                ) : (
                  notes.map((content, index) => (
                    <ContentCard
                      key={index}
                      content={content}
                      onPlayVideo={handlePlayVideo}
                    />
                  ))
                )}
              </TabsContent>

              <TabsContent value="flashcards" className="space-y-4">
                {flashcards.length === 0 ? (
                  <GlassCard className="p-8 text-center">
                    <Brain className="w-12 h-12 text-white/40 mx-auto mb-4" />
                    <p className="text-white/60">No flashcards available.</p>
                  </GlassCard>
                ) : (
                  flashcards.map((content, index) => (
                    <ContentCard
                      key={index}
                      content={content}
                      onPlayVideo={handlePlayVideo}
                    />
                  ))
                )}
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <GlassCard className="p-8 text-center">
            <p className="text-white/60">Course not found.</p>
          </GlassCard>
        )}
      </main>
    </div>
  );
}
