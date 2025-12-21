import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  signupSchema,
  loginSchema, 
  updatePreferenceSchema, 
  updateAcademicHistorySchema,
  chatMessageSchema,
  insertQuizResultSchema,
  courseLevels,
  type Course,
  type AcademicHistoryEntry,
  type Flashcard,
} from "@shared/schema";
import { z } from "zod";
import { ZodError } from "zod";
import bcrypt from "bcrypt";

const HF_API_KEY = process.env.HF_API_KEY;
const HF_MODEL = process.env.HF_MODEL || "meta-llama/Meta-Llama-3-8B-Instruct";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

async function callHuggingFaceAPI(messages: ChatMessage[], maxTokens: number = 300): Promise<string> {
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
        messages,
        max_tokens: maxTokens,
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

  // Map common grade strings to a numeric strength score for overall performance
  const gradeScoreMap: Record<string, number> = {
    "A*": 4,
    "A": 4,
    "A-": 3.7,
    "B+": 3.3,
    "B": 3,
    "B-": 2.7,
    "C+": 2.3,
    "C": 2,
    "C-": 1.7,
    "D+": 1.3,
    "D": 1,
    "E": 0.7,
    "F": 0,
  };

  let avgGradeScore = 0;
  if (academicHistory.length > 0) {
    const total = academicHistory.reduce((sum, h) => {
      const normalized = h.grade.trim().toUpperCase();
      const score = gradeScoreMap[normalized] ?? 2; // default to mid if unknown
      return sum + score;
    }, 0);
    avgGradeScore = total / academicHistory.length;
  }

  const isLowerOverallPerformance = academicHistory.length > 0 && avgGradeScore < 2.4; // roughly C+/B- and below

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

    // Bias course level based on overall performance:
    // - For lower overall grades, strongly favor beginner courses and slightly penalize advanced.
    // - For stronger students, lightly reward intermediate/advanced.
    const level = (course.level || "beginner").toLowerCase();
    if (isLowerOverallPerformance) {
      if (level === "beginner") {
        score += 3;
      } else if (level === "intermediate") {
        score += 1;
      } else if (level === "advanced") {
        score -= 2;
      }
    } else {
      // For stronger profiles, still keep beginner safe but make progression courses a bit more attractive
      if (level === "intermediate") {
        score += 1;
      } else if (level === "advanced") {
        score += 2;
      }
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
  
  const courseLevelEnum = z.enum(courseLevels);

  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const data = signupSchema.parse(req.body);

      const existing = await storage.getUserByEmail(data.email);
      if (existing) {
        res.status(409).json({ error: "User already exists with this email" });
        return;
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      const user = await storage.createUser({
        name: data.name,
        email: data.email,
        password: hashedPassword,
        learningPreference: null,
        academicHistory: [],
        completedCourses: [],
      });

      res.json({
        message: "User registered",
        userId: user.id,
        name: user.name,
        email: user.email,
        learningPreference: user.learningPreference,
      });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Signup error:", error);
        res.status(500).json({ error: "Internal server error" });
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

      const systemPrompt = `You are an expert quiz generator for a programming and computer science learning platform.

Your ONLY task is to write multiple-choice questions based on the course information you receive.

CRITICAL RULES:
- Return ONLY valid JSON with no other text.
- The JSON must be an array of objects in this exact format:
  [{"question": "...", "options": ["A", "B", "C", "D"], "correctIndex": 0}]
- "question" must be clear and unambiguous.
- "options" must be four distinct, plausible answers.
- "correctIndex" must be the 0-based index of the correct option in the options array.
- Use simple language suitable for beginners/intermediate learners.
- Test understanding of key concepts rather than trivial facts.
- Avoid trick questions and avoid repeating the same idea.`;

      const userPrompt = `Generate ${count} multiple-choice questions for this course.

Course title: ${course.title}
Course description: ${course.description}

Key topics and content (use as your main reference):
${contentSummary || "No extra content summary provided; rely on the title and description only."}`;

      const messages: ChatMessage[] = [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ];

      const responseText = await callHuggingFaceAPI(messages, 800);
      
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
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

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const data = loginSchema.parse(req.body);

      const user = await storage.getUserByEmail(data.email);
      if (!user || !user.password) {
        res.status(404).json({ error: "User not found, please sign up" });
        return;
      }

      const isValidPassword = await bcrypt.compare(data.password, user.password);
      if (!isValidPassword) {
        res.status(401).json({ error: "Invalid credentials" });
        return;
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

  // Course level resources
  app.get("/api/courses/:courseId/resources", async (req: Request, res: Response) => {
    try {
      const { courseId } = req.params;
      const levelParam = req.query.level as string | undefined;

      const resources = await storage.getCourseLevelResources(courseId);

      const filtered = levelParam
        ? resources.filter((r) => r.level === levelParam)
        : resources;

      res.json(filtered);
    } catch (error) {
      console.error("Get course resources error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/courses/:courseId/resources", async (req: Request, res: Response) => {
    try {
      const { courseId } = req.params;

      const resourceSchema = z.object({
        level: courseLevelEnum,
        youtubeUrl: z.string().url(),
        notesUrl: z.string().url(),
        notesText: z.string().optional(),
      });

      const bodySchema = z.object({
        resources: z.array(resourceSchema),
      });

      const data = bodySchema.parse(req.body);

      const toInsert = data.resources.map((r) => ({
        courseId,
        level: r.level,
        youtubeUrl: r.youtubeUrl,
        notesUrl: r.notesUrl,
        notesText: r.notesText,
      }));

      const saved = await storage.upsertCourseLevelResources(courseId, toInsert);
      res.json(saved);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Upsert course resources error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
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

  // Flashcards
  app.get("/api/courses/:courseId/flashcards", async (req: Request, res: Response) => {
    try {
      const { courseId } = req.params;
      const level = req.query.level as string | undefined;

      if (!level) {
        res.status(400).json({ error: "Level query parameter is required" });
        return;
      }

      const cards = await storage.getFlashcards(courseId, level);
      res.json(cards);
    } catch (error) {
      console.error("Get flashcards error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/courses/:courseId/flashcards/generate", async (req: Request, res: Response) => {
    try {
      const { courseId } = req.params;

      const bodySchema = z.object({
        level: courseLevelEnum,
        source: z.enum(["notes", "video"]),
      });

      const data = bodySchema.parse(req.body);

      const course = await storage.getCourse(courseId);
      if (!course) {
        res.status(404).json({ error: "Course not found" });
        return;
      }

      const resources = await storage.getCourseLevelResources(courseId);
      const levelResource = resources.find((r) => r.level === data.level);

      let contextText = "";
      if (data.source === "notes") {
        if (levelResource?.notesText) {
          contextText = levelResource.notesText;
        } else if (levelResource?.notesUrl) {
          contextText = `Notes URL: ${levelResource.notesUrl}`;
        }
      } else if (data.source === "video" && levelResource?.youtubeUrl) {
        contextText = `Video URL: ${levelResource.youtubeUrl}`;
      }

      const baseDescription = `${course.title}: ${course.description}`;

      // Helper to build a small, safe fallback set of flashcards when the LLM fails
      const buildFallbackFlashcards = (): { question: string; answer: string }[] => {
        const levelLabel = data.level.charAt(0).toUpperCase() + data.level.slice(1);
        return [
          {
            question: `What is the main goal of the course "${course.title}" at the ${levelLabel} level?`,
            answer: course.description,
          },
          {
            question: `Name one key topic covered in the course "${course.title}".`,
            answer: "Examples include the core concepts described in the course overview, such as the main language, tools, or skills the course focuses on.",
          },
          {
            question: `How can a student get the most value from the ${levelLabel} version of this course?`,
            answer: "By watching the lectures actively, taking notes, reviewing the flashcards, and regularly practicing the concepts shown in the course.",
          },
        ];
      };

      let cardsToSave: { question: string; answer: string }[] = [];

      try {
        const systemPrompt = `You are an expert flashcard generator for a programming and computer science learning platform.

Your ONLY task is to convert the given course information into high‑quality study flashcards.

CRITICAL RULES:
- Return ONLY valid JSON with no explanation or extra text before or after it.
- The JSON must be an array of objects in this exact shape:
  [{"question": "...", "answer": "..."}]
- "question" must be a clear, single question.
- "answer" must be a short, direct explanation of 1–3 sentences.
- Use simple language that a beginner/intermediate student can understand.
- Cover the most important concepts, definitions, and examples from the context.
- Avoid yes/no questions and avoid duplicate or trivial questions.
- Do not include markdown, bullet points, or numbering inside the JSON.`;

        const userPrompt = `Generate 12 helpful flashcards for the following course and level.

Course title and description:
${baseDescription}

Target level: ${data.level}

Learning context (use this as your main source of truth):
${contextText || "No extra context was provided. In that case, rely on the course title and description only."}`;

        const messages: ChatMessage[] = [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ];

        const responseText = await callHuggingFaceAPI(messages, 600);

        const jsonMatch = responseText.match(/\[[\s\S]*\]/);
        if (!jsonMatch) {
          throw new Error("Could not extract JSON from flashcard response");
        }

        const parsed = JSON.parse(jsonMatch[0]);
        if (!Array.isArray(parsed) || parsed.length === 0) {
          throw new Error("Invalid flashcards format");
        }

        cardsToSave = parsed.slice(0, 20).map((c: any) => ({
          question: String(c.question || ""),
          answer: String(c.answer || ""),
        }));
      } catch (aiError) {
        console.error("Flashcard LLM generation failed, using fallback flashcards:", aiError);
        cardsToSave = buildFallbackFlashcards();
      }

      const saved = await storage.replaceFlashcards(courseId, data.level, cardsToSave);

      res.json({ flashcards: saved });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Generate flashcards error:", error);
        res.status(500).json({ error: "Failed to generate flashcards" });
      }
    }
  });

  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const data = chatMessageSchema.parse(req.body);

      const user = await storage.getUser(data.userId);
      const academicHistory = user?.academicHistory || [];
      const learningPreference = user?.learningPreference || null;

      const academicHistoryStr = academicHistory
        .map((h) => `${h.subject}: ${h.grade}`)
        .join(", ");

      const courses = await storage.getAllCourses();
      const recommended = getRecommendedCourses(courses, academicHistory, learningPreference);

      const uniqueTitles = new Set<string>();
      const dashboardTitles: string[] = [];
      for (const course of recommended) {
        if (!uniqueTitles.has(course.title)) {
          uniqueTitles.add(course.title);
          dashboardTitles.push(course.title);
        }
      }

      const fallbackTitles = courses
        .filter((c) => !uniqueTitles.has(c.title))
        .map((c) => c.title);

      for (const title of fallbackTitles) {
        if (dashboardTitles.length >= 5) break;
        if (!uniqueTitles.has(title)) {
          uniqueTitles.add(title);
          dashboardTitles.push(title);
        }
      }

      const dashboardCoursesList = dashboardTitles.join("\n");

      const systemPrompt = `You are an AI course advisor for the MindSpark platform.

Your task is to recommend courses in a VERY STRICT format.

AVAILABLE DASHBOARD COURSES (only use these in the main list):
${dashboardCoursesList || "No dashboard courses available"}

User academic history (subject: grade):
${academicHistoryStr || "Not provided"}

User learning preference (video / notes / flashcards / mixed / null):
${learningPreference || "Not set"}

RULES:
- You MUST recommend from the AVAILABLE DASHBOARD COURSES first.
- If you want to suggest a course that is NOT in AVAILABLE DASHBOARD COURSES, put it ONLY in the "You may also consider" section.
- Use academic history and grades to prioritize courses:
  - Strong CS/AI/software -> prioritize programming/AI/software-related dashboard courses.
  - Strong Data Science/math -> prioritize data/AI/DS-related dashboard courses.
  - Lower grades -> prioritize foundational / beginner dashboard courses.
- Do NOT include duplicates.
- If there are no strong matches, still choose the 3 closest dashboard courses.
- Keep everything short and clean, with course TITLES ONLY.

OUTPUT FORMAT (FOLLOW EXACTLY, NO EXTRA TEXT):
Based on your profile, we have these recommended courses for you:
1. <Course Title>
2. <Course Title>
3. <Course Title>
4. <Course Title>
5. <Course Title>

You may also consider exploring these additional courses:
- <Course Title>
- <Course Title>

- You may output fewer than 5 main courses if appropriate, but never more than 5.
- You may omit the "You may also consider" section entirely if you have no off-dashboard ideas.
You MUST follow the format exactly. No extra commentary, no markdown, no bold text.`;

      const userPrompt = `User query or request:
${data.message}

Remember: respond ONLY with the formatted list as specified.`;

      const messages: ChatMessage[] = [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ];

      const reply = await callHuggingFaceAPI(messages, 300);
      res.json({ reply });
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Chat error:", error);
        res.json({ 
          reply: "Based on your profile, we have these recommended courses for you:\n1. Introduction to Programming\n2. Problem Solving with Code\n3. Fundamentals of Computer Science\n\nYou may also consider exploring these additional courses:\n- Study Skills for Online Learning\n- Beginner Data Science" 
        });
      }
    }
  });

  // Save quiz result
  app.post("/api/quiz-results", async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromHeader(req);
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const saveQuizResultSchema = z.object({
        courseId: z.string(),
        score: z.number().min(0).max(100),
        totalQuestions: z.number().min(1),
        correctAnswers: z.number().min(0),
        passed: z.boolean(),
      });

      const data = saveQuizResultSchema.parse(req.body);
      
      const result = await storage.saveQuizResult({
        userId,
        courseId: data.courseId,
        score: data.score,
        totalQuestions: data.totalQuestions,
        correctAnswers: data.correctAnswers,
        passed: data.passed ? "true" : "false",
      });

      res.json(result);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ error: "Invalid input", details: error.errors });
      } else {
        console.error("Save quiz result error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  });

  // Get quiz results for user
  app.get("/api/quiz-results", async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromHeader(req);
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const results = await storage.getQuizResultsByUser(userId);
      res.json(results);
    } catch (error) {
      console.error("Get quiz results error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get quiz results for specific course
  app.get("/api/quiz-results/:courseId", async (req: Request, res: Response) => {
    try {
      const userId = getUserIdFromHeader(req);
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }

      const { courseId } = req.params;
      const results = await storage.getQuizResultsByUserAndCourse(userId, courseId);
      res.json(results);
    } catch (error) {
      console.error("Get course quiz results error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  return httpServer;
}
