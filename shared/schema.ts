import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Learning preference enum values
export const learningPreferences = ["video", "notes", "flashcards", "mixed"] as const;
export type LearningPreference = typeof learningPreferences[number];

// Course level enum values
export const courseLevels = ["beginner", "intermediate", "advanced"] as const;
export type CourseLevel = typeof courseLevels[number];

// Academic history entry type
export const academicHistoryEntrySchema = z.object({
  subject: z.string().min(1),
  grade: z.string().min(1),
});
export type AcademicHistoryEntry = z.infer<typeof academicHistoryEntrySchema>;

// Course content type
export const courseContentSchema = z.object({
  type: z.enum(["video", "note", "flashcard"]),
  title: z.string(),
  description: z.string().optional(),
  url: z.string().optional(),
  text: z.string().optional(),
});
export type CourseContent = z.infer<typeof courseContentSchema>;

// Quiz question type
export const quizQuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().min(0).max(3),
});
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;

// Users table
export const users = pgTable("users", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  password: text("password").default(""),
  learningPreference: text("learning_preference"),
  academicHistory: jsonb("academic_history").$type<AcademicHistoryEntry[]>().default([]),
  completedCourses: jsonb("completed_courses").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

// Courses table
export const courses = pgTable("courses", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  level: text("level").notNull().default("beginner"),
  tags: jsonb("tags").$type<string[]>().default([]),
  content: jsonb("content").$type<CourseContent[]>().default([]),
  iconColor: text("icon_color").default("#8b5cf6"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Course level resources table
export const courseLevelResources = pgTable("course_level_resources", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id", { length: 36 }).notNull(),
  level: text("level").notNull(),
  youtubeUrl: text("youtube_url").notNull(),
  notesUrl: text("notes_url").notNull(),
  notesText: text("notes_text"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Flashcards table
export const flashcards = pgTable("flashcards", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id", { length: 36 }).notNull(),
  level: text("level").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// User relations
export const usersRelations = relations(users, ({ many }) => ({
  // Relations can be added here if needed
}));

// Course relations
export const coursesRelations = relations(courses, ({ many }) => ({
  // Relations can be added here if needed
}));

// Quiz results table
export const quizResults = pgTable("quiz_results", {
  id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id", { length: 36 }).notNull(),
  courseId: varchar("course_id", { length: 36 }).notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  correctAnswers: integer("correct_answers").notNull(),
  passed: text("passed").notNull().default("false"),
  completedAt: timestamp("completed_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
});

export const insertQuizResultSchema = createInsertSchema(quizResults).omit({
  id: true,
  completedAt: true,
});

export const insertCourseLevelResourceSchema = createInsertSchema(courseLevelResources).omit({
  id: true,
  createdAt: true,
});

export const insertFlashcardSchema = createInsertSchema(flashcards).omit({
  id: true,
  createdAt: true,
});

// Auth schemas
export const signupSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Valid email is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// Update preference schema
export const updatePreferenceSchema = z.object({
  learningPreference: z.enum(learningPreferences),
});

// Update academic history schema
export const updateAcademicHistorySchema = z.object({
  academicHistory: z.array(academicHistoryEntrySchema),
});

// Chat message schema
export const chatMessageSchema = z.object({
  userId: z.string(),
  message: z.string().min(1),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof courses.$inferSelect;
export type InsertQuizResult = z.infer<typeof insertQuizResultSchema>;
export type QuizResult = typeof quizResults.$inferSelect;
export type CourseLevelResource = typeof courseLevelResources.$inferSelect;
export type InsertCourseLevelResource = z.infer<typeof insertCourseLevelResourceSchema>;
export type Flashcard = typeof flashcards.$inferSelect;
export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdatePreferenceInput = z.infer<typeof updatePreferenceSchema>;
export type UpdateAcademicHistoryInput = z.infer<typeof updateAcademicHistorySchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
