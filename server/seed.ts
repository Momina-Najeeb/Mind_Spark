import { db } from "./db";
import { courses } from "@shared/schema";
import { sql } from "drizzle-orm";

const seedCourses = [
  {
    title: "Introduction to Python Programming",
    description: "Master the fundamentals of Python programming. Learn variables, data types, control structures, functions, and object-oriented programming concepts.",
    level: "beginner",
    tags: ["programming", "python", "cs", "software"],
    content: [
      { type: "video" as const, title: "Getting Started with Python", description: "Installation and your first program" },
      { type: "note" as const, title: "Python Basics", text: "Variables, data types, and operators" },
      { type: "flashcard" as const, title: "Python Syntax Quiz", text: "Test your knowledge of Python syntax" },
    ],
    iconColor: "#3776AB",
  },
  {
    title: "Web Development Fundamentals",
    description: "Build modern websites from scratch. Cover HTML, CSS, JavaScript, and responsive design principles for creating beautiful web experiences.",
    level: "beginner",
    tags: ["programming", "web", "cs", "software"],
    content: [
      { type: "video" as const, title: "HTML Basics", description: "Structure your web pages" },
      { type: "note" as const, title: "CSS Styling Guide", text: "Make your pages beautiful" },
      { type: "video" as const, title: "JavaScript Essentials", description: "Add interactivity to your sites" },
    ],
    iconColor: "#E34F26",
  },
  {
    title: "Data Science with Python",
    description: "Analyze data like a pro. Learn pandas, NumPy, matplotlib, and scikit-learn for data manipulation, visualization, and machine learning.",
    level: "intermediate",
    tags: ["data", "python", "ai", "math"],
    content: [
      { type: "video" as const, title: "Pandas DataFrames", description: "Master data manipulation" },
      { type: "note" as const, title: "Statistical Analysis", text: "Key statistical concepts for data science" },
      { type: "flashcard" as const, title: "Data Science Vocabulary", text: "Essential terms and concepts" },
    ],
    iconColor: "#FF6F00",
  },
  {
    title: "Machine Learning Basics",
    description: "Understand the foundations of machine learning. Explore supervised and unsupervised learning, neural networks, and practical AI applications.",
    level: "intermediate",
    tags: ["ai", "data", "math", "programming"],
    content: [
      { type: "video" as const, title: "What is Machine Learning?", description: "Introduction to ML concepts" },
      { type: "note" as const, title: "Supervised vs Unsupervised Learning", text: "Understanding different approaches" },
      { type: "video" as const, title: "Building Your First Model", description: "Hands-on ML project" },
    ],
    iconColor: "#00BFA5",
  },
  {
    title: "Database Design & SQL",
    description: "Design efficient databases and write powerful SQL queries. Learn normalization, joins, indexes, and database optimization techniques.",
    level: "beginner",
    tags: ["programming", "database", "cs", "software"],
    content: [
      { type: "video" as const, title: "Introduction to Databases", description: "Database fundamentals" },
      { type: "note" as const, title: "SQL Query Guide", text: "SELECT, INSERT, UPDATE, DELETE" },
      { type: "flashcard" as const, title: "SQL Commands", text: "Practice common SQL operations" },
    ],
    iconColor: "#336791",
  },
  {
    title: "Advanced Mathematics for CS",
    description: "Strengthen your mathematical foundations. Cover linear algebra, calculus, probability, and discrete mathematics essential for computer science.",
    level: "advanced",
    tags: ["math", "cs", "theory"],
    content: [
      { type: "video" as const, title: "Linear Algebra Essentials", description: "Vectors, matrices, and transformations" },
      { type: "note" as const, title: "Probability Theory", text: "Foundations of probabilistic thinking" },
      { type: "flashcard" as const, title: "Math Formulas", text: "Key formulas to remember" },
    ],
    iconColor: "#9C27B0",
  },
  {
    title: "Mobile App Development",
    description: "Create cross-platform mobile apps. Learn React Native fundamentals, state management, navigation, and deployment to app stores.",
    level: "intermediate",
    tags: ["programming", "mobile", "software"],
    content: [
      { type: "video" as const, title: "React Native Setup", description: "Set up your development environment" },
      { type: "note" as const, title: "Component Architecture", text: "Building reusable components" },
      { type: "video" as const, title: "Publishing Your App", description: "Deploy to iOS and Android" },
    ],
    iconColor: "#61DAFB",
  },
  {
    title: "Cybersecurity Fundamentals",
    description: "Protect systems and data from threats. Understand encryption, network security, ethical hacking, and security best practices.",
    level: "intermediate",
    tags: ["security", "cs", "programming"],
    content: [
      { type: "video" as const, title: "Security Basics", description: "Introduction to cybersecurity" },
      { type: "note" as const, title: "Encryption Methods", text: "Understanding cryptographic techniques" },
      { type: "flashcard" as const, title: "Security Terms", text: "Key security vocabulary" },
    ],
    iconColor: "#F44336",
  },
  {
    title: "Cloud Computing with AWS",
    description: "Master cloud infrastructure. Learn AWS services including EC2, S3, Lambda, and best practices for scalable cloud architecture.",
    level: "intermediate",
    tags: ["cloud", "programming", "software"],
    content: [
      { type: "video" as const, title: "AWS Overview", description: "Introduction to cloud services" },
      { type: "note" as const, title: "EC2 and S3 Guide", text: "Core AWS services explained" },
      { type: "video" as const, title: "Serverless with Lambda", description: "Build without managing servers" },
    ],
    iconColor: "#FF9900",
  },
  {
    title: "Algorithms & Data Structures",
    description: "Solve complex problems efficiently. Master arrays, trees, graphs, sorting, searching, and algorithm design techniques.",
    level: "intermediate",
    tags: ["cs", "programming", "theory", "math"],
    content: [
      { type: "video" as const, title: "Big O Notation", description: "Understanding algorithm complexity" },
      { type: "note" as const, title: "Common Data Structures", text: "Arrays, linked lists, trees, and graphs" },
      { type: "flashcard" as const, title: "Algorithm Patterns", text: "Recognize common problem patterns" },
    ],
    iconColor: "#673AB7",
  },
];

export async function seedDatabase() {
  try {
    const existingCourses = await db.select().from(courses);
    
    if (existingCourses.length === 0) {
      console.log("Seeding database with courses...");
      
      for (const course of seedCourses) {
        await db.insert(courses).values(course);
      }
      
      console.log(`Successfully seeded ${seedCourses.length} courses`);
    } else {
      console.log(`Database already has ${existingCourses.length} courses, skipping seed`);
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
