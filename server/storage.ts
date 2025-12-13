import { 
  users, 
  courses,
  quizResults,
  type User, 
  type UpsertUser,
  type Course,
  type InsertCourse,
  type QuizResult,
  type InsertQuizResult,
  type AcademicHistoryEntry,
  type LearningPreference
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations - mandatory for Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Additional user operations
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUserPreference(id: string, preference: LearningPreference): Promise<User | undefined>;
  updateUserAcademicHistory(id: string, history: AcademicHistoryEntry[]): Promise<User | undefined>;
  addCompletedCourse(userId: string, courseId: string): Promise<User | undefined>;
  
  // Course operations
  getAllCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, data: Partial<InsertCourse>): Promise<Course | undefined>;
  
  // Quiz result operations
  saveQuizResult(result: InsertQuizResult): Promise<QuizResult>;
  getQuizResultsByUser(userId: string): Promise<QuizResult[]>;
  getQuizResultsByUserAndCourse(userId: string, courseId: string): Promise<QuizResult[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations - mandatory for Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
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

  async updateCourse(id: string, data: Partial<InsertCourse>): Promise<Course | undefined> {
    const [course] = await db
      .update(courses)
      .set(data)
      .where(eq(courses.id, id))
      .returning();
    return course || undefined;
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
