import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Award, Star, Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { Course } from "@shared/schema";
import mindsparkLogo from "@assets/image_1765644440585.png";

export default function CertificatePage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();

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

  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const displayName = user?.firstName 
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}`
    : "Student";

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex flex-col items-center justify-center p-4 md:p-8">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/30 via-transparent to-transparent" />
      
      <div className="relative z-10 w-full max-w-4xl">
        <div className="flex justify-between items-center mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="text-white/70" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="aspect-[1.414] bg-white/5 rounded-3xl p-8">
            <Skeleton className="w-full h-full bg-white/10" />
          </div>
        ) : (
          <div 
            className="relative aspect-[1.414] bg-gradient-to-br from-slate-100 to-slate-200 rounded-3xl overflow-hidden shadow-2xl"
            data-testid="certificate-container"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-purple-100/30 via-transparent to-blue-100/30" />
            
            <div className="absolute inset-4 md:inset-8 border-4 border-double border-purple-300 rounded-2xl" />
            <div className="absolute inset-6 md:inset-12 border border-purple-200 rounded-xl" />
            
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 md:p-16">
              <div className="absolute top-4 left-4 md:top-8 md:left-8">
                <Star className="w-6 h-6 md:w-8 md:h-8 text-yellow-500 fill-yellow-500" />
              </div>
              <div className="absolute top-4 right-4 md:top-8 md:right-8">
                <Star className="w-6 h-6 md:w-8 md:h-8 text-yellow-500 fill-yellow-500" />
              </div>
              <div className="absolute bottom-4 left-4 md:bottom-8 md:left-8">
                <Star className="w-6 h-6 md:w-8 md:h-8 text-yellow-500 fill-yellow-500" />
              </div>
              <div className="absolute bottom-4 right-4 md:bottom-8 md:right-8">
                <Star className="w-6 h-6 md:w-8 md:h-8 text-yellow-500 fill-yellow-500" />
              </div>

              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center mb-4 md:mb-6 shadow-lg">
                <Award className="w-8 h-8 md:w-10 md:h-10 text-white" />
              </div>

              <h1 className="text-2xl md:text-4xl font-bold text-slate-800 mb-2 text-center" style={{ fontFamily: "Playfair Display, serif" }}>
                Certificate of Completion
              </h1>
              
              <p className="text-slate-600 mb-4 md:mb-8 text-center text-sm md:text-base">
                This is to certify that
              </p>

              <h2 
                className="text-3xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-600 mb-4 md:mb-6 text-center"
                style={{ fontFamily: "Playfair Display, serif" }}
                data-testid="text-user-name"
              >
                {displayName}
              </h2>

              <p className="text-slate-600 mb-2 text-center text-sm md:text-base">
                has successfully completed the course
              </p>

              <h3 
                className="text-xl md:text-2xl font-semibold text-slate-800 mb-4 md:mb-8 text-center px-4"
                data-testid="text-course-title"
              >
                {course?.title || "Course"}
              </h3>

              <div className="flex flex-col items-center gap-2">
                <p className="text-slate-500 text-sm">Issued on</p>
                <p className="text-slate-700 font-medium" data-testid="text-date">
                  {currentDate}
                </p>
              </div>

              <div className="absolute bottom-8 md:bottom-16 left-1/2 -translate-x-1/2">
                <div className="flex items-center gap-2">
                  <img 
                    src={mindsparkLogo} 
                    alt="MindSpark" 
                    className="w-6 h-6 md:w-8 md:h-8 object-contain"
                  />
                  <span className="text-slate-700 font-semibold text-sm md:text-base">MindSpark</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-center mt-6 gap-4">
          <Link href="/dashboard">
            <Button variant="outline" className="border-white/20 text-white" data-testid="button-dashboard">
              Back to Courses
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
