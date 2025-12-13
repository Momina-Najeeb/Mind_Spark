# MindSpark - Personalized E-Learning Platform

## Overview

MindSpark is a full-stack personalized e-learning web application designed for university students. The platform provides AI-powered course recommendations, interactive quizzes, and personalized learning paths based on user preferences and academic history. Key features include:

- **Personalized Learning Preferences**: Users select their preferred learning style (video lectures, reading notes, flashcards, or mixed) during onboarding
- **Password Authentication**: Email and password-based login with bcrypt hashing - creates new users or verifies existing ones
- **AI Chatbot**: Course advisor powered by Hugging Face Inference API for personalized recommendations
- **Quiz Generation**: AI-generated quizzes based on course content
- **Course Catalog**: Pre-seeded courses covering programming, data science, machine learning, and web development
- **Progress Tracking**: Completed courses and certificates

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Design Theme**: Dark glassy aesthetic with purple accent colors, backdrop blur effects, and gradient backgrounds
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ES modules
- **API Pattern**: RESTful endpoints under /api prefix
- **Session Handling**: Stateless - user ID passed via x-user-id header from client-side localStorage

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: shared/schema.ts (shared between frontend and backend)
- **Migrations**: Drizzle Kit with migrations output to /migrations folder
- **Tables**: 
  - `users` - stores user profiles, learning preferences, academic history, completed courses
  - `courses` - stores course catalog with content, tags, and difficulty levels

### AI Integration
- **Provider**: Hugging Face Router API (router.huggingface.co)
- **Model**: Configurable via HF_MODEL env var (defaults to meta-llama/Meta-Llama-3-8B-Instruct)
- **Endpoint**: OpenAI-compatible chat completions API
- **Usage**: Backend-only calls for chatbot responses and quiz generation
- **Authentication**: HF_API_KEY environment variable required
- **Fallback**: Returns friendly fallback responses if AI service is unavailable

### Key Design Decisions

1. **Shared Schema Pattern**: Database schema and Zod validation schemas are defined in shared/schema.ts, enabling type safety across frontend and backend

2. **Client-Side Auth Storage**: User session stored in localStorage rather than server sessions - simplifies architecture for university project scope

3. **Database Seeding**: Courses are automatically seeded on server startup via server/seed.ts

4. **Single Build Output**: Production build bundles server to dist/index.cjs and client to dist/public/

## External Dependencies

### Database
- **PostgreSQL**: Required via DATABASE_URL environment variable
- **Drizzle ORM**: Schema management and query building

### AI Services
- **Hugging Face Router API**: Required for chatbot and quiz generation
  - HF_API_KEY: API key for authentication (requires "Inference Providers" permission)
  - HF_MODEL: Optional model override (default: meta-llama/Meta-Llama-3-8B-Instruct)
  - API Endpoint: https://router.huggingface.co/v1/chat/completions

### Frontend Libraries
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, forms, etc.)
- **shadcn/ui**: Pre-styled component library built on Radix
- **Lucide React**: Icon library
- **TanStack React Query**: Data fetching and caching
- **React Hook Form + Zod**: Form validation

### Development Tools
- **Vite**: Development server and build tool
- **TSX**: TypeScript execution for Node.js
- **ESBuild**: Production server bundling