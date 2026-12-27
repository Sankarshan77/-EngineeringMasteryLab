/**
 * Core TypeScript Interfaces for Engineering Mastery Lab.
 *
 * Why this file exists:
 * Defining shared types in one place ensures that our curriculum data,
 * API responses, and React components all agree on the exact shape of data.
 */

export type TopicStatus =
  | "not_started"
  | "in_progress"
  | "needs_revision"
  | "completed";

export type CurriculumCategory =
  | "Programming Languages"
  | "Frontend"
  | "Backend"
  | "Databases"
  | "DevOps & Cloud"
  | "Security"
  | "CS Fundamentals"
  | "AI & Agents";

export interface NativeCodeExample {
  title: string;
  language: string;
  code: string;
  expectedOutput: string;
  lineByLineExplanation: string;
}

export interface ComparisonItem {
  technology: string;
  whenToUse: string;
  keyDifference: string;
}

export interface RecallQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface InterviewQuestionItem {
  id: string;
  category: string;
  difficulty: "Beginner" | "Basic Intermediate" | "Intermediate";
  question: string;
  timeLimitSeconds: number;
  expectedKeywords: string[];
  expectedAnswer: string;
  followUpQuestion: string;
}

/**
 * Every lesson follows the 12-step structured teaching methodology:
 * 1. WHAT  2. WHY  3. WHERE  4. HOW  5. NATIVE IMPLEMENTATION
 * 6. VISUALIZATION  7. PRACTICAL EXAMPLE  8. COMPARISON
 * 9. ADVANTAGES & LIMITATIONS  10. INTERVIEW QUESTIONS
 * 11. ANSWER PRACTICE  12. RECALL TEST
 */
export interface LessonTopic {
  id: string;
  title: string;
  category: CurriculumCategory;
  weekNumber: 1 | 2 | 3 | 4;
  estimatedMinutes: number;
  prerequisites: string[];
  leadsTo: string[];
  visualizationId?: string;
  interactiveSandbox?: "redis" | "sql" | "html-css";

  // 1-4: Foundational mental model
  whatIsIt: string;
  whyCreated: string;
  whereUsed: string[];
  howItWorksInternally: string;

  // 5: Native-language implementation
  nativeExamples: NativeCodeExample[];

  // 7: Practical engineering scenario
  practicalScenarioTitle: string;
  practicalScenarioDescription: string;
  practicalScenarioCode: string;

  // 8: Comparison with similar technologies
  comparisons: ComparisonItem[];

  // 9: Advantages and limitations
  advantages: string[];
  limitations: string[];
  commonMisconceptions: string[];

  // 10-12: Interview prep, Explain-It-Yourself, and Recall Test
  interviewQuestions: InterviewQuestionItem[];
  explainItPrompt: string;
  explainItRequiredConcepts: string[];
  explainItReference: string;
  recallTest: RecallQuestion[];
}

export interface TopicProgressRecord {
  topic_id: string;
  category: string;
  status: TopicStatus;
  confidence_score: number;
  quiz_score: number;
  review_count: number;
  next_review_days: number;
  notes: string;
  last_studied_at: string;
}

export interface DashboardSummary {
  total_topics_tracked: number;
  completed_topics: number;
  in_progress_topics: number;
  needs_revision_topics: number;
  current_streak_days: number;
  interview_readiness_score: number;
  average_quiz_score: number;
  total_interview_attempts: number;
  total_explain_attempts: number;
  category_summaries: {
    category: string;
    total_tracked: number;
    completed_count: number;
    needs_revision_count: number;
    average_confidence: number;
    average_quiz_score: number;
  }[];
  weak_topics: TopicProgressRecord[];
  due_for_revision: TopicProgressRecord[];
}
