import type { CurriculumCategory, LessonTopic } from "../types/curriculum";
import { LANGUAGE_TOPICS } from "./curriculumLanguages";
import { FRONTEND_TOPICS } from "./curriculumFrontend";
import { BACKEND_TOPICS } from "./curriculumBackend";
import { DATABASE_TOPICS } from "./curriculumDatabases";
import { DEVOPS_TOPICS } from "./curriculumDevops";
import { SECURITY_TOPICS } from "./curriculumSecurity";
import { CS_FUNDAMENTALS_TOPICS } from "./curriculumCS";
import { AI_AGENT_TOPICS } from "./curriculumAI";

export const ALL_CURRICULUM_TOPICS: LessonTopic[] = [
  ...LANGUAGE_TOPICS,
  ...FRONTEND_TOPICS,
  ...BACKEND_TOPICS,
  ...DATABASE_TOPICS,
  ...DEVOPS_TOPICS,
  ...SECURITY_TOPICS,
  ...CS_FUNDAMENTALS_TOPICS,
  ...AI_AGENT_TOPICS,
];

export const CURRICULUM_CATEGORIES: CurriculumCategory[] = [
  "Programming Languages",
  "Frontend",
  "Backend",
  "Databases",
  "DevOps & Cloud",
  "Security",
  "CS Fundamentals",
  "AI & Agents",
];

export function findTopicById(topicId: string | undefined): LessonTopic | undefined {
  if (!topicId) return undefined;
  return ALL_CURRICULUM_TOPICS.find((topic) => topic.id === topicId);
}
