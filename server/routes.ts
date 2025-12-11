import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  loginSchema, 
  updatePreferenceSchema, 
  updateAcademicHistorySchema,
  chatMessageSchema,
  type Course,
  type AcademicHistoryEntry
} from "@shared/schema";
import { ZodError } from "zod";

const HF_API_KEY = process.env.HF_API_KEY;
const HF_MODEL = process.env.HF_MODEL || "meta-llama/Meta-Llama-3-8B-Instruct";

async function callHuggingFaceAPI(prompt: string): Promise<string> {
  if (!HF_API_KEY) {
    throw new Error("HF_API_KEY is not configured");
  }

  const response = await fetch(
    "https://router.huggingface.co/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HF_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: HF_MODEL,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 500,
        temperature: 0.7,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Hugging Face API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  
  if (data.choices && data.choices[0]?.message?.content) {
    return data.choices[0].message.content.trim();
  }
  
  throw new Error("Unexpected response format from Hugging Face API");
}

function getUserIdFromHeader(req: Request): string | null {
  return req.headers["x-user-id"] as string || null;
}

function getRecommendedCourses(
  courses: Course[],
  academicHistory: AcademicHistoryEntry[],
  learningPreference: string | null
): Course[] {
  const strongSubjects = academicHistory
    .filter((h) => ["A*", "A", "A-", "B+", "B"].includes(h.grade))
    .map((h) => h.subject.toLowerCase());

  const csKeywords = ["computer", "cs", "programming", "software", "code"];
  const mathKeywords = ["math", "mathematics", "calculus", "algebra", "statistics"];
  const scienceKeywords = ["physics", "chemistry", "biology", "science"];

  const hasStrongCS = strongSubjects.some((s) =>
    csKeywords.some((k) => s.includes(k))
  );
  const hasStrongMath = strongSubjects.some((s) =>
    mathKeywords.some((k) => s.includes(k))
  );
  const hasStrongScience = strongSubjects.some((s) =>
    scienceKeywords.some((k) => s.includes(k))
  );

  const scoredCourses = courses.map((course) => {
    let score = 0;
    const tags = (course.tags || []).map((t) => t.toLowerCase());

    if (hasStrongCS && (tags.includes("programming") || tags.includes("cs") || tags.includes("software"))) {
      score += 3;
    }
    if (hasStrongMath && (tags.includes("data") || tags.includes("ai") || tags.includes("math"))) {
      score += 3;
    }
    if (hasStrongScience && (tags.includes("science") || tags.includes("research"))) {
      score += 2;
    }

    if (learningPreference) {
      const content = course.content || [];
      const hasMatchingContent = content.some((c) => {
        if (learningPreference === "video" && c.type === "video") return true;
        if (learningPreference === "notes" && c.type === "note") return true;
        if (learningPreference === "flashcards" && c.type === "flashcard") return true;
        if (learningPreference === "mixed") return true;
        return false;
      });
      if (hasMatchingContent) score += 1;
    }

    return { course, score };
  });

  scoredCourses.sort((a, b) => b.score - a.score);
  
  return scoredCourses.map((s) => s.course);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post("/api/auth/login-or-register", async (req: Request, res: Response) => {
    try {
      const data = loginSchema.parse(req.body);
      
      let user = await storage.getUserByEmail(data.email);
      
      if (!user) {
        user = await storage.createUser({
          name: data.name,
          email: data.email,
          learningPreference: null,
          academicHistory: [],
          completedCourses: [],
        });
      }

      res.json({
        message: "User logged in",
        userId: user.id,
        name: user.name,
        email: user.email,
        learningPreference: user.learningPreference,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Login error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  app.get("/api/user/me", async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromHeader(req);
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(user);
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/user/preference", async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromHeader(req);
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const data = updatePreferenceSchema.parse(req.body);
      const user = await storage.updateUserPreference(userId, data.learningPreference);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ message: "Preference updated", user });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Update preference error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  app.put("/api/user/academic-history", async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromHeader(req);
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const data = updateAcademicHistorySchema.parse(req.body);
      const user = await storage.updateUserAcademicHistory(userId, data.academicHistory);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ message: "Academic history updated", user });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Update academic history error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  app.post("/api/user/complete-course/:courseId", async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromHeader(req);
      if (!userId) {
        return res.status(401).json({ error: "User ID required" });
      }

      const { courseId } = req.params;
      const user = await storage.addCompletedCourse(userId, courseId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ message: "Course completed", user });
    } catch (error) {
      console.error("Complete course error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/courses", async (_req: Request, res: Response) => {
    try {
      const courses = await storage.getAllCourses();
      res.json(courses);
    } catch (error) {
      console.error("Get courses error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/courses/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const course = await storage.getCourse(id);
      
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }

      res.json(course);
    } catch (error) {
      console.error("Get course error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/recommend/by-user", async (req: Request, res: Response) => {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ error: "User ID required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const courses = await storage.getAllCourses();
      const recommendations = getRecommendedCourses(
        courses,
        user.academicHistory || [],
        user.learningPreference
      );

      res.json({ recommendations });
    } catch (error) {
      console.error("Recommendation error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const data = chatMessageSchema.parse(req.body);
      
      let userContext = "";
      if (data.userId) {
        const user = await storage.getUser(data.userId);
        if (user) {
          const historyStr = (user.academicHistory || [])
            .map((h) => `${h.subject}: ${h.grade}`)
            .join(", ");
          
          userContext = `
User Profile:
- Learning Preference: ${user.learningPreference || "Not set"}
- Academic History: ${historyStr || "Not provided"}
`;
        }
      }

      const prompt = `<s>[INST] You are a helpful course advisor for MindSpark, an e-learning platform for university students. You help students discover courses based on their interests, academic strengths, and career goals.

${userContext}

Student's question: ${data.message}

Provide a helpful, personalized response. Be encouraging and specific with course recommendations when relevant. Keep your response concise (2-3 paragraphs max). [/INST]`;

      const reply = await callHuggingFaceAPI(prompt);
      res.json({ reply });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Chat error:", error);
        res.json({ 
          reply: "I'm your AI learning assistant! While I'm having some connection issues, I can still help you learn. What topic would you like to explore? I recommend starting with a course that matches your interests!" 
        });
      }
    }
  });

  app.get("/api/quizzes/generate-llm/:courseId", async (req: Request, res: Response) => {
    try {
      const { courseId } = req.params;
      const count = parseInt(req.query.count as string) || 5;

      const course = await storage.getCourse(courseId);
      if (!course) {
        return res.status(404).json({ error: "Course not found" });
      }

      const contentSummary = (course.content || [])
        .slice(0, 5)
        .map((c) => `${c.title}: ${c.description || c.text || ""}`)
        .join("\n");

      const prompt = `<s>[INST] Generate exactly ${count} multiple choice questions about the following course topic. The course is "${course.title}" which covers: ${course.description}

${contentSummary ? `Content overview:\n${contentSummary}` : ""}

Return ONLY a valid JSON array with no additional text. Each question must follow this exact format:
[
  {
    "question": "What is...",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0
  }
]

Make questions educational and relevant to the course topic. Ensure correctIndex is 0-3 corresponding to the correct option. [/INST]`;

      const response = await callHuggingFaceAPI(prompt);
      
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("Could not extract JSON from response");
      }

      const questions = JSON.parse(jsonMatch[0]);
      
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("Invalid questions format");
      }

      const validQuestions = questions.slice(0, count).map((q: any) => ({
        question: String(q.question || ""),
        options: Array.isArray(q.options) ? q.options.slice(0, 4).map(String) : ["A", "B", "C", "D"],
        correctIndex: typeof q.correctIndex === "number" ? Math.min(Math.max(0, q.correctIndex), 3) : 0,
      }));

      res.json({
        topicId: courseId,
        questions: validQuestions,
      });
    } catch (error) {
      console.error("Quiz generation error:", error);
      res.json({ 
        topicId: req.params.courseId,
        questions: [
          {
            question: "What is the main purpose of this course?",
            options: ["Learning new skills", "Entertainment", "Networking", "None of the above"],
            correctIndex: 0
          },
          {
            question: "Which approach is best for learning?",
            options: ["Passive reading", "Active practice", "Memorization only", "Skipping content"],
            correctIndex: 1
          },
          {
            question: "How should you approach difficult concepts?",
            options: ["Give up quickly", "Skip them", "Break them into smaller parts", "Ignore them"],
            correctIndex: 2
          },
          {
            question: "What helps reinforce learning?",
            options: ["Watching once", "Regular review", "Cramming", "Avoiding questions"],
            correctIndex: 1
          },
          {
            question: "What's important for success in online learning?",
            options: ["Procrastination", "Self-discipline", "Multitasking", "Skipping assignments"],
            correctIndex: 1
          }
        ]
      });
    }
  });

  return httpServer;
}
