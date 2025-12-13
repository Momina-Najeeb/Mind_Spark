import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navbar } from "@/components/navbar";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Save, Loader2, GraduationCap } from "lucide-react";
import { getUserId } from "@/lib/auth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AcademicHistoryEntry, User } from "@shared/schema";

const gradeOptions = ["A*", "A", "A-", "B+", "B", "B-", "C+", "C", "C-", "D", "E", "F"];

export default function AcademicHistoryPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const userId = getUserId();
  const [entries, setEntries] = useState<AcademicHistoryEntry[]>([]);

  useEffect(() => {
    if (!userId) {
      setLocation("/");
    }
  }, [userId, setLocation]);

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/user/me", userId],
    queryFn: async () => {
      const response = await fetch("/api/user/me", {
        headers: { "x-user-id": userId || "" },
      });
      if (!response.ok) throw new Error("Failed to fetch user");
      return response.json();
    },
    enabled: !!userId,
  });

  useEffect(() => {
    if (user?.academicHistory) {
      setEntries(user.academicHistory);
    }
  }, [user]);

  const saveMutation = useMutation({
    mutationFn: async (history: AcademicHistoryEntry[]) => {
      const response = await apiRequest("PUT", "/api/user/academic-history", { academicHistory: history }, {
        headers: { "x-user-id": userId || "" },
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/me", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/recommend/by-user", userId] });
      toast({
        title: "Saved successfully",
        description: "Your academic history has been updated",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to save",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
  });

  const addEntry = () => {
    setEntries([...entries, { subject: "", grade: "" }]);
  };

  const removeEntry = (index: number) => {
    setEntries(entries.filter((_, i) => i !== index));
  };

  const updateEntry = (index: number, field: keyof AcademicHistoryEntry, value: string) => {
    const updated = [...entries];
    updated[index] = { ...updated[index], [field]: value };
    setEntries(updated);
  };

  const handleSave = () => {
    const validEntries = entries.filter((e) => e.subject.trim() && e.grade);
    saveMutation.mutate(validEntries);
  };

  if (!userId) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-50">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-100/30 via-transparent to-transparent" />
      <Navbar />
      
      <main className="relative z-10 pt-24 pb-12 px-4 md:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-foreground" />
              </div>
              <h1 className="text-3xl font-bold text-foreground" data-testid="text-title">
                Academic History
              </h1>
            </div>
            <p className="text-foreground/60">
              Enter your subjects and grades to get personalized recommendations
            </p>
          </div>

          <GlassCard className="p-6">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="flex-1 h-10 bg-card" />
                    <Skeleton className="w-32 h-10 bg-card" />
                    <Skeleton className="w-10 h-10 bg-card" />
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="space-y-4 mb-6">
                  {entries.length === 0 ? (
                    <div className="text-center py-8">
                      <GraduationCap className="w-12 h-12 text-foreground/30 mx-auto mb-3" />
                      <p className="text-foreground/60 mb-4">No academic history yet</p>
                      <Button
                        onClick={addEntry}
                        variant="outline"
                        className="border-border text-foreground"
                        data-testid="button-add-first"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add your first subject
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-[1fr_120px_40px] gap-4 text-sm text-foreground/60 font-medium">
                        <span>Subject</span>
                        <span>Grade</span>
                        <span></span>
                      </div>
                      {entries.map((entry, index) => (
                        <div key={index} className="grid grid-cols-[1fr_120px_40px] gap-4" data-testid={`row-entry-${index}`}>
                          <Input
                            value={entry.subject}
                            onChange={(e) => updateEntry(index, "subject", e.target.value)}
                            placeholder="e.g., Computer Science"
                            className="bg-card/50 border-border text-foreground placeholder:text-foreground/40"
                            data-testid={`input-subject-${index}`}
                          />
                          <Select
                            value={entry.grade}
                            onValueChange={(value) => updateEntry(index, "grade", value)}
                          >
                            <SelectTrigger 
                              className="bg-card/50 border-border text-foreground"
                              data-testid={`select-grade-${index}`}
                            >
                              <SelectValue placeholder="Grade" />
                            </SelectTrigger>
                            <SelectContent>
                              {gradeOptions.map((grade) => (
                                <SelectItem key={grade} value={grade}>
                                  {grade}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeEntry(index)}
                            className="text-foreground/60 hover:text-red-400"
                            data-testid={`button-remove-${index}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </>
                  )}
                </div>

                {entries.length > 0 && (
                  <div className="flex flex-wrap gap-4 justify-between pt-4 border-t border-border">
                    <Button
                      onClick={addEntry}
                      variant="outline"
                      className="border-border text-foreground"
                      data-testid="button-add"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Subject
                    </Button>
                    <Button
                      onClick={handleSave}
                      disabled={saveMutation.isPending}
                      className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400"
                      data-testid="button-save"
                    >
                      {saveMutation.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Save className="w-4 h-4 mr-2" />
                      )}
                      Save Academic History
                    </Button>
                  </div>
                )}
              </>
            )}
          </GlassCard>
        </div>
      </main>
    </div>
  );
}
