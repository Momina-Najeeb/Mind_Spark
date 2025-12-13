import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Learning preference enum values
export const learningPreferences = ["video", "notes", "flashcards", "mixed"] as const;
export type LearningPreference = typeof learningPreferences[number];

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

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table - updated for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  learningPreference: text("learning_preference"),
  academicHistory: jsonb("academic_history").$type<AcademicHistoryEntry[]>().default([]),
  completedCourses: jsonb("completed_courses").$type<string[]>().default([]),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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

// Upsert user type for Replit Auth
export type UpsertUser = typeof users.$inferInsert;

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCourseSchema = createInsertSchema(courses).omit({
  id: true,
  createdAt: true,
});

export const insertQuizResultSchema = createInsertSchema(quizResults).omit({
  id: true,
  completedAt: true,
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
export type UpdatePreferenceInput = z.infer<typeof updatePreferenceSchema>;
export type UpdateAcademicHistoryInput = z.infer<typeof updateAcademicHistorySchema>;
export type ChatMessageInput = z.infer<typeof chatMessageSchema>;
