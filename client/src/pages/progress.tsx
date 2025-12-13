import { useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Trophy, 
  Target, 
  Calendar,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Award,
  BookOpen
} from "lucide-react";
import { getUserId } from "@/lib/auth";
import type { QuizResult, Course } from "@shared/schema";

interface QuizResultWithCourse extends QuizResult {
  course?: Course;
}

export default function ProgressPage() {
  const [, setLocation] = useLocation();
  const userId = getUserId();

  useEffect(() => {
    if (!userId) {
      setLocation("/");
    }
  }, [userId, setLocation]);

  const { data: quizResults, isLoading: resultsLoading } = useQuery<QuizResult[]>({
    queryKey: ["/api/quiz-results"],
    queryFn: async () => {
      const response = await fetch("/api/quiz-results", {
        headers: { "x-user-id": userId || "" },
      });
      if (!response.ok) throw new Error("Failed to fetch quiz results");
      return response.json();
    },
    enabled: !!userId,
  });

  const { data: courses } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
    enabled: !!userId,
  });

  const resultsWithCourses: QuizResultWithCourse[] = (quizResults || []).map(result => ({
    ...result,
    course: courses?.find(c => c.id === result.courseId),
  }));

  const totalQuizzes = resultsWithCourses.length;
  const passedQuizzes = resultsWithCourses.filter(r => r.passed === "true").length;
  const averageScore = totalQuizzes > 0 
    ? Math.round(resultsWithCourses.reduce((sum, r) => sum + r.score, 0) / totalQuizzes) 
    : 0;

  if (!userId) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-50">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-100/30 via-transparent to-transparent" />
      <Navbar />
      
      <main className="relative z-10 pt-24 pb-12 px-4 md:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2" data-testid="text-progress-title">
              Your Progress
            </h1>
            <p className="text-foreground/60">
              Track your quiz attempts and see how you're improving
            </p>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <GlassCard className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                  <Target className="w-6 h-6 text-foreground" />
                </div>
                <div>
                  <p className="text-foreground/60 text-sm">Total Quizzes</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-quizzes">{totalQuizzes}</p>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-foreground" />
                </div>
                <div>
                  <p className="text-foreground/60 text-sm">Quizzes Passed</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-passed-quizzes">{passedQuizzes}</p>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-yellow-500 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-foreground" />
                </div>
                <div>
                  <p className="text-foreground/60 text-sm">Average Score</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-average-score">{averageScore}%</p>
                </div>
              </div>
            </GlassCard>
          </div>

          {/* Quiz History */}
          <GlassCard className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-6 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-400" />
              Quiz History
            </h2>

            {resultsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-card/50">
                    <Skeleton className="w-12 h-12 rounded-xl bg-card" />
                    <div className="flex-1">
                      <Skeleton className="h-5 w-1/3 mb-2 bg-card" />
                      <Skeleton className="h-4 w-1/4 bg-card" />
                    </div>
                    <Skeleton className="h-8 w-20 rounded-full bg-card" />
                  </div>
                ))}
              </div>
            ) : resultsWithCourses.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No quiz attempts yet</h3>
                <p className="text-foreground/60 mb-6">Start taking quizzes to track your progress</p>
                <Link href="/dashboard">
                  <Button className="bg-gradient-to-r from-amber-500 to-orange-500" data-testid="button-go-dashboard">
                    Browse Courses
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {resultsWithCourses.map((result) => (
                  <div 
                    key={result.id} 
                    className="flex items-center gap-4 p-4 rounded-xl bg-card/50 hover:bg-card transition-colors"
                    data-testid={`row-quiz-result-${result.id}`}
                  >
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: result.course?.iconColor || "#8b5cf6" }}
                    >
                      <BookOpen className="w-6 h-6 text-foreground" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="text-foreground font-medium truncate" data-testid={`text-course-name-${result.id}`}>
                        {result.course?.title || "Unknown Course"}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-foreground/60">
                        <span data-testid={`text-score-${result.id}`}>
                          Score: {result.score}%
                        </span>
                        <span>
                          {result.correctAnswers}/{result.totalQuestions} correct
                        </span>
                        <span>
                          {result.completedAt ? new Date(result.completedAt).toLocaleDateString() : "Unknown date"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 flex-shrink-0">
                      {result.passed === "true" ? (
                        <Badge className="bg-green-500/20 text-green-300 border-0 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Passed
                        </Badge>
                      ) : (
                        <Badge className="bg-red-500/20 text-red-300 border-0 flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          Failed
                        </Badge>
                      )}
                      
                      {result.passed === "true" && (
                        <Link href={`/certificate/${result.courseId}`}>
                          <Button size="sm" variant="ghost" className="text-yellow-400 hover:text-yellow-300" data-testid={`button-certificate-${result.id}`}>
                            <Award className="w-4 h-4" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      </main>
    </div>
  );
}
