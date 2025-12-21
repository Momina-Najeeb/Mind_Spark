import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BookOpen, 
  Play, 
  Sparkles,
  GraduationCap,
  TrendingUp
} from "lucide-react";
import { getStoredUser, getUserId } from "@/lib/auth";
import logoImage from "@assets/image_1765655054243.png";
import type { Course } from "@shared/schema";

function CourseCard({ course }: { course: Course }) {
  const [, setLocation] = useLocation();
  
  return (
    <GlassCard hover className="p-6 flex flex-col h-full" data-testid={`card-course-${course.id}`}>
      <div 
        className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
        style={{ backgroundColor: course.iconColor || "#8b5cf6" }}
      >
        <BookOpen className="w-6 h-6 text-foreground" />
      </div>
      
      <h3 className="text-xl font-semibold text-foreground mb-2" data-testid={`text-course-title-${course.id}`}>
        {course.title}
      </h3>
      
      <p className="text-foreground/60 text-sm mb-4 flex-grow" data-testid={`text-course-description-${course.id}`}>
        {course.description}
      </p>
      
      <div className="flex flex-wrap gap-2 mb-4">
        {(course.tags || []).slice(0, 3).map((tag, index) => (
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
      
      <div className="flex flex-col gap-2">
        <Button
          onClick={() => setLocation(`/course/${course.id}`)}
          variant="outline"
          className="w-full border-border text-foreground"
          data-testid={`button-view-${course.id}`}
        >
          <BookOpen className="w-4 h-4 mr-2" />
          View Course
        </Button>
        <Button
          onClick={() => setLocation(`/quiz/${course.id}`)}
          className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-foreground"
          data-testid={`button-quiz-${course.id}`}
        >
          <Play className="w-4 h-4 mr-2" />
          Take Quiz
        </Button>
      </div>
    </GlassCard>
  );
}

function CourseCardSkeleton() {
  return (
    <GlassCard className="p-6">
      <Skeleton className="w-12 h-12 rounded-xl mb-4 bg-card" />
      <Skeleton className="h-6 w-3/4 mb-2 bg-card" />
      <Skeleton className="h-4 w-full mb-1 bg-card" />
      <Skeleton className="h-4 w-2/3 mb-4 bg-card" />
      <div className="flex gap-2 mb-4">
        <Skeleton className="h-6 w-16 rounded-full bg-card" />
        <Skeleton className="h-6 w-20 rounded-full bg-card" />
      </div>
      <Skeleton className="h-10 w-full bg-card" />
    </GlassCard>
  );
}

export default function DashboardPage() {
  const [, setLocation] = useLocation();
  const user = getStoredUser();
  const userId = getUserId();

  useEffect(() => {
    if (!userId) {
      setLocation("/");
    }
  }, [userId, setLocation]);

  const { data: recommendations, isLoading, error } = useQuery<{ recommendations: Course[] }>({
    queryKey: ["/api/recommend/by-user", userId],
    queryFn: async () => {
      const response = await fetch("/api/recommend/by-user", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "x-user-id": userId || "" 
        },
        body: JSON.stringify({ userId }),
      });
      if (!response.ok) throw new Error("Failed to fetch recommendations");
      return response.json();
    },
    enabled: !!userId,
  });

  if (!userId) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-50">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-100/30 via-transparent to-transparent" />
      <Navbar />
      
      <main className="relative z-10 pt-24 pb-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <img src={logoImage} alt="MindSpark" className="w-10 h-10" />
              <h1 className="text-3xl md:text-4xl font-bold text-foreground" data-testid="text-welcome">
                Welcome back, {user?.userName || "Learner"}
              </h1>
            </div>
            <p className="text-foreground/60 text-lg ml-13" data-testid="text-subtitle">
              Based on your academic history and learning preferences
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <GlassCard className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-foreground" />
                </div>
                <div>
                  <p className="text-foreground/60 text-sm">Learning Style</p>
                  <p className="text-foreground font-semibold capitalize" data-testid="text-learning-style">
                    {user?.learningPreference || "Not set"}
                  </p>
                </div>
              </div>
            </GlassCard>

            <Link href="/academic-history">
              <GlassCard hover className="p-6 cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-foreground" />
                  </div>
                  <div>
                    <p className="text-foreground/60 text-sm">Academic History</p>
                    <p className="text-foreground font-semibold" data-testid="link-academic-history">
                      Manage Results
                    </p>
                  </div>
                </div>
              </GlassCard>
            </Link>

            <Link href="/chat">
              <GlassCard hover className="p-6 cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-400 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-foreground" />
                  </div>
                  <div>
                    <p className="text-foreground/60 text-sm">AI Advisor</p>
                    <p className="text-foreground font-semibold" data-testid="link-chat">
                      Get Guidance
                    </p>
                  </div>
                </div>
              </GlassCard>
            </Link>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-recommended">
              Recommended Courses
            </h2>
            <p className="text-foreground/60">
              Curated based on your strengths and interests
            </p>
          </div>

          {error && (
            <GlassCard className="p-8 text-center">
              <p className="text-foreground/60">Failed to load recommendations. Please try again.</p>
            </GlassCard>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <>
                <CourseCardSkeleton />
                <CourseCardSkeleton />
                <CourseCardSkeleton />
              </>
            ) : (
              (() => {
                const desiredOrder = [
                  "Introduction to Python Programming",
                  "Web Development Fundamentals",
                  "Machine Learning Basics",
                  "Database Design & SQL",
                  "Advanced Mathematics for CS",
                  "Mobile App Development",
                  "Cybersecurity Fundamentals",
                  "Cloud Computing with AWS",
                  "Algorithms & Data Structures",
                  "Data Science with Python",
                ];

                const courses = recommendations?.recommendations || [];

                const orderedCourses = [...courses].sort((a, b) => {
                  const indexA = desiredOrder.indexOf(a.title);
                  const indexB = desiredOrder.indexOf(b.title);

                  const safeA = indexA === -1 ? Number.MAX_SAFE_INTEGER : indexA;
                  const safeB = indexB === -1 ? Number.MAX_SAFE_INTEGER : indexB;

                  return safeA - safeB;
                });

                return orderedCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ));
              })()
            )}
          </div>

          {!isLoading && (!recommendations?.recommendations || recommendations.recommendations.length === 0) && (
            <GlassCard className="p-8 text-center">
              <GraduationCap className="w-12 h-12 text-foreground/40 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No recommendations yet</h3>
              <p className="text-foreground/60 mb-4">
                Add your academic history to get personalized course recommendations
              </p>
              <Link href="/academic-history">
                <Button className="bg-gradient-to-r from-amber-500 to-orange-500">
                  Add Academic History
                </Button>
              </Link>
            </GlassCard>
          )}
        </div>
      </main>
    </div>
  );
}
