import { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Trophy,
  RotateCcw,
  Award,
  Loader2,
  BookOpen
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { cn } from "@/lib/utils";
import type { QuizQuestion, Course } from "@shared/schema";

interface QuizData {
  topicId: string;
  questions: QuizQuestion[];
}

export default function QuizPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;
  const { isLoading: authLoading, isAuthenticated } = useAuth();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [showResult, setShowResult] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = "/api/login";
    }
  }, [authLoading, isAuthenticated]);

  const { data: course } = useQuery<Course>({
    queryKey: ["/api/courses", courseId],
    queryFn: async () => {
      const response = await fetch(`/api/courses/${courseId}`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to fetch course");
      return response.json();
    },
    enabled: !!courseId && isAuthenticated,
  });

  const { data: quizData, isLoading, error, refetch } = useQuery<QuizData>({
    queryKey: ["/api/quizzes/generate-llm", courseId],
    queryFn: async () => {
      const response = await fetch(`/api/quizzes/generate-llm/${courseId}?count=5`, { credentials: "include" });
      if (!response.ok) throw new Error("Failed to generate quiz");
      return response.json();
    },
    enabled: !!courseId && isAuthenticated,
    refetchOnWindowFocus: false,
    staleTime: Infinity,
  });

  const completeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/user/complete-course/${courseId}`, {});
      return response.json();
    },
  });

  const saveQuizResultMutation = useMutation({
    mutationFn: async (data: { score: number; totalQuestions: number; correctAnswers: number; passed: boolean }) => {
      const response = await apiRequest("POST", "/api/quiz-results", {
        courseId,
        ...data,
      });
      return response.json();
    },
  });

  const questions = quizData?.questions || [];
  const question = questions[currentQuestion];
  const totalQuestions = questions.length;

  const handleSelectAnswer = (index: number) => {
    if (showResult) return;
    setSelectedAnswer(index);
  };

  const handleNext = () => {
    if (selectedAnswer === null) return;

    const newAnswers = [...answers, selectedAnswer];
    setAnswers(newAnswers);

    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      setQuizCompleted(true);
      const correctAnswers = newAnswers.filter(
        (answer, index) => answer === questions[index]?.correctIndex
      ).length;
      const score = Math.round((correctAnswers / totalQuestions) * 100);
      const passed = score >= 70;
      
      saveQuizResultMutation.mutate({
        score,
        totalQuestions,
        correctAnswers,
        passed,
      });
      
      if (passed) {
        completeMutation.mutate();
      }
    }
  };

  const handleShowResult = () => {
    setShowResult(true);
  };

  const calculateScore = (answerList: number[]) => {
    const correct = answerList.filter(
      (answer, index) => answer === questions[index]?.correctIndex
    ).length;
    return Math.round((correct / totalQuestions) * 100);
  };

  const handleRetry = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setAnswers([]);
    setShowResult(false);
    setQuizCompleted(false);
    refetch();
  };

  const score = quizCompleted ? calculateScore(answers) : 0;
  const passed = score >= 70;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />
      <Navbar />
      
      <main className="relative z-10 pt-24 pb-12 px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          {isLoading ? (
            <GlassCard className="p-8">
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
                <p className="text-white/60 text-center">
                  Generating quiz questions using AI...
                </p>
                <p className="text-white/40 text-sm text-center">
                  This may take a moment
                </p>
              </div>
            </GlassCard>
          ) : error ? (
            <GlassCard className="p-8 text-center">
              <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-white mb-2">Failed to generate quiz</h2>
              <p className="text-white/60 mb-4">There was an error generating the quiz. Please try again.</p>
              <Button onClick={() => refetch()} className="bg-gradient-to-r from-purple-600 to-blue-600">
                <RotateCcw className="w-4 h-4 mr-2" />
                Try Again
              </Button>
            </GlassCard>
          ) : quizCompleted ? (
            <GlassCard className={cn(
              "p-8 text-center",
              passed ? "bg-gradient-to-br from-green-900/30 to-emerald-900/30" : ""
            )}>
              <div className={cn(
                "w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6",
                passed 
                  ? "bg-gradient-to-br from-green-500 to-emerald-500" 
                  : "bg-gradient-to-br from-orange-500 to-red-500"
              )}>
                {passed ? (
                  <Trophy className="w-10 h-10 text-white" />
                ) : (
                  <RotateCcw className="w-10 h-10 text-white" />
                )}
              </div>

              <h2 className="text-3xl font-bold text-white mb-2" data-testid="text-score">
                You scored {score}%
              </h2>
              <p className="text-white/60 mb-6">
                {passed
                  ? "Congratulations! You've passed the quiz."
                  : "Keep practicing! You need 70% to pass."}
              </p>

              <div className="flex flex-wrap gap-4 justify-center">
                {passed && (
                  <Link href={`/certificate/${courseId}`}>
                    <Button className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400" data-testid="button-certificate">
                      <Award className="w-4 h-4 mr-2" />
                      View Certificate
                    </Button>
                  </Link>
                )}
                <Button
                  variant="outline"
                  onClick={handleRetry}
                  className="border-white/20 text-white"
                  data-testid="button-retry"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Link href="/dashboard">
                  <Button variant="ghost" className="text-white/70" data-testid="button-dashboard">
                    Back to Dashboard
                  </Button>
                </Link>
              </div>
            </GlassCard>
          ) : question ? (
            <>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h1 className="text-xl font-semibold text-white" data-testid="text-course-title">
                        {course?.title || "Quiz"}
                      </h1>
                      <p className="text-white/60 text-sm">
                        Question {currentQuestion + 1} of {totalQuestions}
                      </p>
                    </div>
                  </div>
                </div>
                <Progress 
                  value={((currentQuestion + 1) / totalQuestions) * 100} 
                  className="h-2 bg-white/10"
                />
              </div>

              <GlassCard className="p-8">
                <h2 className="text-xl md:text-2xl font-semibold text-white mb-6" data-testid="text-question">
                  {question.question}
                </h2>

                <div className="space-y-3 mb-8">
                  {question.options.map((option, index) => {
                    const isSelected = selectedAnswer === index;
                    const isCorrect = question.correctIndex === index;
                    const showCorrectness = showResult;

                    return (
                      <button
                        key={index}
                        onClick={() => handleSelectAnswer(index)}
                        disabled={showResult}
                        className={cn(
                          "w-full text-left p-4 rounded-xl border-2 transition-all duration-200",
                          !showCorrectness && !isSelected && "border-white/10 bg-white/5 hover:bg-white/10 hover:border-purple-500/50",
                          !showCorrectness && isSelected && "border-purple-500 bg-purple-500/20",
                          showCorrectness && isCorrect && "border-green-500 bg-green-500/20",
                          showCorrectness && isSelected && !isCorrect && "border-red-500 bg-red-500/20"
                        )}
                        data-testid={`option-${index}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold",
                            !showCorrectness && !isSelected && "bg-white/10 text-white/70",
                            !showCorrectness && isSelected && "bg-purple-500 text-white",
                            showCorrectness && isCorrect && "bg-green-500 text-white",
                            showCorrectness && isSelected && !isCorrect && "bg-red-500 text-white"
                          )}>
                            {showCorrectness ? (
                              isCorrect ? <CheckCircle2 className="w-5 h-5" /> : 
                              isSelected ? <XCircle className="w-5 h-5" /> : 
                              String.fromCharCode(65 + index)
                            ) : (
                              String.fromCharCode(65 + index)
                            )}
                          </div>
                          <span className="text-white">{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end gap-3">
                  {!showResult ? (
                    <Button
                      onClick={handleShowResult}
                      disabled={selectedAnswer === null}
                      className="bg-gradient-to-r from-purple-600 to-blue-600"
                      data-testid="button-check"
                    >
                      Check Answer
                    </Button>
                  ) : (
                    <Button
                      onClick={handleNext}
                      className="bg-gradient-to-r from-purple-600 to-blue-600"
                      data-testid="button-next"
                    >
                      {currentQuestion < totalQuestions - 1 ? (
                        <>
                          Next Question
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </>
                      ) : (
                        "See Results"
                      )}
                    </Button>
                  )}
                </div>
              </GlassCard>
            </>
          ) : (
            <GlassCard className="p-8 text-center">
              <p className="text-white/60">No questions available</p>
            </GlassCard>
          )}
        </div>
      </main>
    </div>
  );
}
