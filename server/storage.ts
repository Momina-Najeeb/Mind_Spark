import { 
  users, 
  courses,
  type User, 
  type InsertUser, 
  type Course,
  type InsertCourse,
  type AcademicHistoryEntry,
  type LearningPreference
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserPreference(id: string, preference: LearningPreference): Promise<User | undefined>;
  updateUserAcademicHistory(id: string, history: AcademicHistoryEntry[]): Promise<User | undefined>;
  addCompletedCourse(userId: string, courseId: string): Promise<User | undefined>;
  
  // Course operations
  getAllCourses(): Promise<Course[]>;
  getCourse(id: string): Promise<Course | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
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
}

export const storage = new DatabaseStorage();
