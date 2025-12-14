import { 
  users, 
  courses,
  quizResults,
  courseLevelResources,
  flashcards,
  type User, 
  type InsertUser, 
  type Course,
  type InsertCourse,
  type QuizResult,
  type InsertQuizResult,
  type AcademicHistoryEntry,
  type LearningPreference,
  type CourseLevelResource,
  type InsertCourseLevelResource,
  type Flashcard,
  type InsertFlashcard,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPreference(id: string, preference: LearningPreference): Promise<User | undefined>;
  updateUserAcademicHistory(id: string, history: AcademicHistoryEntry[]): Promise<User | undefined>;
  addCompletedCourse(userId: string, courseId: string): Promise<User | undefined>;
  updateUserPassword(id: string, password: string): Promise<User | undefined>;
  
  // Course operations
  getAllCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  // Course level resources
  getCourseLevelResources(courseId: string): Promise<CourseLevelResource[]>;
  upsertCourseLevelResources(courseId: string, resources: InsertCourseLevelResource[]): Promise<CourseLevelResource[]>;
  // Flashcards
  getFlashcards(courseId: string, level: string): Promise<Flashcard[]>;
  replaceFlashcards(courseId: string, level: string, cards: { question: string; answer: string }[]): Promise<Flashcard[]>;
  
  // Quiz result operations
  saveQuizResult(result: InsertQuizResult): Promise<QuizResult>;
  getQuizResultsByUser(userId: string): Promise<QuizResult[]>;
  getQuizResultsByUserAndCourse(userId: string, courseId: string): Promise<QuizResult[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserPreference(id: string, preference: LearningPreference): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ learningPreference: preference })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async updateUserAcademicHistory(id: string, history: AcademicHistoryEntry[]): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ academicHistory: history })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async addCompletedCourse(userId: string, courseId: string): Promise<User | undefined> {
    const user = await this.getUser(userId);
    if (!user) return undefined;
    
    const completedCourses = [...(user.completedCourses || [])];
    if (!completedCourses.includes(courseId)) {
      completedCourses.push(courseId);
    }
    
    const [updatedUser] = await db
      .update(users)
      .set({ completedCourses })
      .where(eq(users.id, userId))
      .returning();
    return updatedUser || undefined;
  }

  async updateUserPassword(id: string, password: string): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ password })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getAllCourses(): Promise<Course[]> {
    return db.select().from(courses);
  }

  async getCourse(id: string): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const [course] = await db
      .insert(courses)
      .values(insertCourse)
      .returning();
    return course;
  }

  async getCourseLevelResources(courseId: string): Promise<CourseLevelResource[]> {
    return db
      .select()
      .from(courseLevelResources)
      .where(eq(courseLevelResources.courseId, courseId));
  }

  async upsertCourseLevelResources(courseId: string, resources: InsertCourseLevelResource[]): Promise<CourseLevelResource[]> {
    // Delete existing resources for this course then insert new ones
    await db.delete(courseLevelResources).where(eq(courseLevelResources.courseId, courseId));

    if (resources.length === 0) return [];

    const rowsToInsert = resources.map((r) => ({ ...r, courseId }));
    const inserted = await db
      .insert(courseLevelResources)
      .values(rowsToInsert)
      .returning();
    return inserted;
  }

  async getFlashcards(courseId: string, level: string): Promise<Flashcard[]> {
    return db
      .select()
      .from(flashcards)
      .where(and(eq(flashcards.courseId, courseId), eq(flashcards.level, level)))
      .orderBy(desc(flashcards.createdAt));
  }

  async replaceFlashcards(courseId: string, level: string, cards: { question: string; answer: string }[]): Promise<Flashcard[]> {
    await db
      .delete(flashcards)
      .where(and(eq(flashcards.courseId, courseId), eq(flashcards.level, level)));

    if (cards.length === 0) return [];

    const rowsToInsert = cards.map((c) => ({ ...c, courseId, level }));
    const inserted = await db
      .insert(flashcards)
      .values(rowsToInsert)
      .returning();
    return inserted;
  }

  async saveQuizResult(result: InsertQuizResult): Promise<QuizResult> {
    const [quizResult] = await db
      .insert(quizResults)
      .values(result)
      .returning();
    return quizResult;
  }

  async getQuizResultsByUser(userId: string): Promise<QuizResult[]> {
    return db
      .select()
      .from(quizResults)
      .where(eq(quizResults.userId, userId))
      .orderBy(desc(quizResults.completedAt));
  }

  async getQuizResultsByUserAndCourse(userId: string, courseId: string): Promise<QuizResult[]> {
    return db
      .select()
      .from(quizResults)
      .where(and(eq(quizResults.userId, userId), eq(quizResults.courseId, courseId)))
      .orderBy(desc(quizResults.completedAt));
  }
}

export const storage = new DatabaseStorage();
