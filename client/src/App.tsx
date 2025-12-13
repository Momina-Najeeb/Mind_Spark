import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import OnboardingPage from "@/pages/onboarding";
import DashboardPage from "@/pages/dashboard";
import ChatPage from "@/pages/chat";
import AcademicHistoryPage from "@/pages/academic-history";
import QuizPage from "@/pages/quiz";
import CertificatePage from "@/pages/certificate";
import CourseDetailPage from "@/pages/course-detail";
import ProgressPage from "@/pages/progress";
import AdminPage from "@/pages/admin";

function Router() {
  return (
    <Switch>
      <Route path="/" component={LoginPage} />
      <Route path="/onboarding" component={OnboardingPage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/chat" component={ChatPage} />
      <Route path="/academic-history" component={AcademicHistoryPage} />
      <Route path="/course/:courseId" component={CourseDetailPage} />
      <Route path="/quiz/:courseId" component={QuizPage} />
      <Route path="/certificate/:courseId" component={CertificatePage} />
      <Route path="/progress" component={ProgressPage} />
      <Route path="/admin" component={AdminPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
