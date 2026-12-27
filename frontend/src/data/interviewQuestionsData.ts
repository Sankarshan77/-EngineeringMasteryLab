import type { InterviewQuestionItem } from "../types/curriculum";
import { ALL_CURRICULUM_TOPICS } from "./curriculumData";

export const INTERVIEW_CATEGORIES = [
  "All",
  "Java",
  "Python",
  "JavaScript",
  "React",
  "Backend",
  "Database",
  "Redis",
  "Docker and DevOps",
  "AWS",
  "Security",
  "OOP",
  "DBMS",
  "OS",
  "Networking",
  "System Design",
  "General SWE",
];

const EXTRA_SCENARIO_QUESTIONS: InterviewQuestionItem[] = [
  {
    id: "iq-scenario-rate-limit",
    category: "System Design",
    difficulty: "Basic Intermediate",
    question:
      "Your application is receiving 10,000 requests per minute from a few abusive IPs. How would you prevent repeated requests from overwhelming your backend?",
    timeLimitSeconds: 120,
    expectedKeywords: ["rate limiting", "Redis", "INCR", "EXPIRE", "Nginx", "429", "cache"],
    expectedAnswer:
      "Place a reverse proxy/API gateway (like Nginx) in front of the backend and implement distributed rate limiting using Redis (`INCR` + `EXPIRE` per IP/API key). Return `429 Too Many Requests` once the threshold is exceeded, and cache frequent read responses in Redis so they never hit the database.",
    followUpQuestion: "What happens if Redis itself temporarily goes down?",
  },
  {
    id: "iq-scenario-slow-db",
    category: "Database",
    difficulty: "Intermediate",
    question:
      "A `SELECT * FROM orders WHERE customer_email = ?` query suddenly takes 3 seconds in production as the table grew to 5 million rows. How do you diagnose and fix it?",
    timeLimitSeconds: 120,
    expectedKeywords: ["EXPLAIN", "full table scan", "index", "B-Tree", "SELECT"],
    expectedAnswer:
      "Run `EXPLAIN ANALYZE` on the query to confirm it's doing a sequential full table scan. Add a B-Tree index on `customer_email`, avoid `SELECT *` by fetching only needed columns, and consider caching hot results in Redis.",
    followUpQuestion: "Why shouldn't we add indexes to every single column?",
  },
];

export const ALL_INTERVIEW_QUESTIONS: InterviewQuestionItem[] = [
  ...EXTRA_SCENARIO_QUESTIONS,
  ...ALL_CURRICULUM_TOPICS.flatMap((topic) => topic.interviewQuestions),
];
