import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Navbar } from "@/components/navbar";
import { GlassCard } from "@/components/glass-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  ArrowLeft, 
  BookOpen, 
  Pencil, 
  Save, 
  X, 
  Plus, 
  Trash2,
  PlayCircle,
  FileText,
  Brain
} from "lucide-react";
import type { Course } from "@shared/schema";

interface ContentItem {
  type: "video" | "note" | "flashcard";
  title: string;
  description?: string;
  url?: string;
  text?: string;
}

function ContentItemEditor({ 
  item, 
  index, 
  onUpdate, 
  onRemove 
}: { 
  item: ContentItem; 
  index: number;
  onUpdate: (index: number, item: ContentItem) => void;
  onRemove: (index: number) => void;
}) {
  const getIcon = () => {
    switch (item.type) {
      case "video":
        return <PlayCircle className="w-5 h-5 text-purple-400" />;
      case "note":
        return <FileText className="w-5 h-5 text-blue-400" />;
      case "flashcard":
        return <Brain className="w-5 h-5 text-green-400" />;
      default:
        return <BookOpen className="w-5 h-5 text-white/60" />;
    }
  };

  return (
    <div className="p-4 bg-white/5 rounded-lg border border-white/10 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {getIcon()}
          <Badge variant="secondary" className="bg-white/10 text-white/70 border-0">
            {item.type}
          </Badge>
        </div>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => onRemove(index)}
          className="text-red-400"
          data-testid={`button-remove-content-${index}`}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="space-y-2">
        <Label className="text-white/70">Title</Label>
        <Input
          value={item.title}
          onChange={(e) => onUpdate(index, { ...item, title: e.target.value })}
          className="bg-white/5 border-white/20 text-white"
          data-testid={`input-content-title-${index}`}
        />
      </div>

      {item.type === "video" && (
        <div className="space-y-2">
          <Label className="text-white/70">YouTube URL</Label>
          <Input
            value={item.url || ""}
            onChange={(e) => onUpdate(index, { ...item, url: e.target.value })}
            placeholder="https://www.youtube.com/watch?v=..."
            className="bg-white/5 border-white/20 text-white"
            data-testid={`input-content-url-${index}`}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label className="text-white/70">
          {item.type === "note" ? "Content (Markdown)" : "Description"}
        </Label>
        <Textarea
          value={item.type === "note" ? (item.text || "") : (item.description || "")}
          onChange={(e) => {
            if (item.type === "note") {
              onUpdate(index, { ...item, text: e.target.value });
            } else {
              onUpdate(index, { ...item, description: e.target.value });
            }
          }}
          className="bg-white/5 border-white/20 text-white min-h-[100px]"
          data-testid={`input-content-text-${index}`}
        />
      </div>
    </div>
  );
}

function CourseEditor({ 
  course, 
  onClose 
}: { 
  course: Course; 
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description);
  const normalizedLevel = course.level.charAt(0).toUpperCase() + course.level.slice(1).toLowerCase();
  const [level, setLevel] = useState(normalizedLevel);
  const [content, setContent] = useState<ContentItem[]>(
    (course.content || []).map(c => ({
      type: c.type as "video" | "note" | "flashcard",
      title: c.title,
      description: c.description,
      url: c.url,
      text: c.text,
    }))
  );

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<Course>) => {
      return apiRequest("PUT", `/api/courses/${course.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", course.id] });
      toast({
        title: "Course updated",
        description: "The course has been saved successfully.",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update course. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateMutation.mutate({
      title,
      description,
      level,
      content: content.map(c => ({
        type: c.type,
        title: c.title,
        description: c.description,
        url: c.url,
        text: c.text,
      })),
    });
  };

  const handleUpdateContent = (index: number, item: ContentItem) => {
    const newContent = [...content];
    newContent[index] = item;
    setContent(newContent);
  };

  const handleRemoveContent = (index: number) => {
    setContent(content.filter((_, i) => i !== index));
  };

  const handleAddContent = (type: "video" | "note" | "flashcard") => {
    setContent([
      ...content,
      {
        type,
        title: `New ${type.charAt(0).toUpperCase() + type.slice(1)}`,
        description: "",
        url: type === "video" ? "" : undefined,
        text: type === "note" ? "" : undefined,
      },
    ]);
  };

  return (
    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-slate-900 border-white/20">
      <DialogHeader>
        <DialogTitle className="text-white flex items-center gap-2">
          <Pencil className="w-5 h-5" />
          Edit Course
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-6 py-4">
        <div className="space-y-2">
          <Label className="text-white/70">Title</Label>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-white/5 border-white/20 text-white"
            data-testid="input-course-title"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-white/70">Description</Label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="bg-white/5 border-white/20 text-white min-h-[100px]"
            data-testid="input-course-description"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-white/70">Level</Label>
          <Select value={level} onValueChange={setLevel}>
            <SelectTrigger className="bg-white/5 border-white/20 text-white" data-testid="select-course-level">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Beginner">Beginner</SelectItem>
              <SelectItem value="Intermediate">Intermediate</SelectItem>
              <SelectItem value="Advanced">Advanced</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="text-white/70">Content Items</Label>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAddContent("video")}
                className="border-purple-500/50 text-purple-300"
                data-testid="button-add-video"
              >
                <PlayCircle className="w-4 h-4 mr-1" />
                Video
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAddContent("note")}
                className="border-blue-500/50 text-blue-300"
                data-testid="button-add-note"
              >
                <FileText className="w-4 h-4 mr-1" />
                Note
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleAddContent("flashcard")}
                className="border-green-500/50 text-green-300"
                data-testid="button-add-flashcard"
              >
                <Brain className="w-4 h-4 mr-1" />
                Flashcard
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {content.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-white/20 rounded-lg">
                <Plus className="w-8 h-8 text-white/40 mx-auto mb-2" />
                <p className="text-white/60">No content items. Add videos, notes, or flashcards above.</p>
              </div>
            ) : (
              content.map((item, index) => (
                <ContentItemEditor
                  key={index}
                  item={item}
                  index={index}
                  onUpdate={handleUpdateContent}
                  onRemove={handleRemoveContent}
                />
              ))
            )}
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
        <Button variant="outline" onClick={onClose} data-testid="button-cancel">
          <X className="w-4 h-4 mr-2" />
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="bg-gradient-to-r from-purple-600 to-blue-600"
          data-testid="button-save-course"
        >
          <Save className="w-4 h-4 mr-2" />
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </DialogContent>
  );
}

export default function AdminPage() {
  const [, setLocation] = useLocation();
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const { data: courses, isLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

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
          
          <h1 className="text-3xl font-bold text-white mb-2" data-testid="text-admin-title">
            Course Administration
          </h1>
          <p className="text-white/60">
            Manage course content, add videos, notes, and flashcards.
          </p>
        </div>

        {isLoading ? (
          <div className="grid gap-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 bg-white/10" />
            ))}
          </div>
        ) : (
          <div className="grid gap-4">
            {(courses || []).map((course) => (
              <GlassCard 
                key={course.id} 
                className="p-6"
                data-testid={`card-course-${course.id}`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    <div 
                      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: (course.iconColor || "#8b5cf6") + "20" }}
                    >
                      <BookOpen className="w-6 h-6" style={{ color: course.iconColor || "#8b5cf6" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-white truncate">
                        {course.title}
                      </h3>
                      <p className="text-white/60 text-sm truncate">
                        {course.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-white/50 border-white/20">
                          {course.level}
                        </Badge>
                        <Badge variant="secondary" className="bg-white/10 text-white/60 border-0">
                          {(course.content || []).length} items
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setEditingCourse(course)}
                    className="border-purple-500/50 text-purple-300"
                    data-testid={`button-edit-course-${course.id}`}
                  >
                    <Pencil className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </main>

      <Dialog open={!!editingCourse} onOpenChange={(open) => !open && setEditingCourse(null)}>
        {editingCourse && (
          <CourseEditor 
            course={editingCourse} 
            onClose={() => setEditingCourse(null)} 
          />
        )}
      </Dialog>
    </div>
  );
}
