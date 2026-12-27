/**
 * Backend API Client.
 *
 * Why this file exists:
 * Keeping all `fetch()` calls in one module means components never duplicate
 * URL strings or error-handling logic. If an endpoint changes, we update it here.
 */

import type {
  DashboardSummary,
  TopicProgressRecord,
  TopicStatus,
} from "../types/curriculum";

const API_BASE = "/api";

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: {
      "Content-Type": "application/json",
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  return requestJson<DashboardSummary>("/progress/dashboard");
}

export async function fetchAllTopicProgress(): Promise<TopicProgressRecord[]> {
  return requestJson<TopicProgressRecord[]>("/progress/topics");
}

export async function saveTopicProgress(payload: {
  topic_id: string;
  category: string;
  status: TopicStatus;
  confidence_score: number;
  quiz_score?: number;
  notes?: string;
}): Promise<TopicProgressRecord> {
  return requestJson<TopicProgressRecord>("/progress/topics", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface SqlTableSnapshot {
  table_name: string;
  columns: string[];
  rows: Record<string, unknown>[];
}

export interface SqlQueryResult {
  success: boolean;
  message: string;
  columns: string[];
  rows: Record<string, unknown>[];
  rows_affected: number;
  execution_time_ms: number;
  tables_snapshot: SqlTableSnapshot[];
  is_simulation_note: string;
}

export async function fetchSqlTables(): Promise<SqlTableSnapshot[]> {
  return requestJson<SqlTableSnapshot[]>("/sandbox/sql/tables");
}

export async function executeSqlQuery(
  sql: string,
  resetSandbox = false
): Promise<SqlQueryResult> {
  return requestJson<SqlQueryResult>("/sandbox/sql/execute", {
    method: "POST",
    body: JSON.stringify({ sql, reset_sandbox: resetSandbox }),
  });
}

export async function resetSqlSandbox(): Promise<SqlTableSnapshot[]> {
  return requestJson<SqlTableSnapshot[]>("/sandbox/sql/reset", {
    method: "POST",
  });
}

export interface RedisKeySnapshot {
  key: string;
  data_type: string;
  value: unknown;
  ttl_seconds: number;
}

export interface RedisCommandResult {
  success: boolean;
  command: string;
  output: string;
  internal_explanation: string;
  store_snapshot: RedisKeySnapshot[];
  is_simulation_note: string;
}

export async function fetchRedisKeys(): Promise<RedisKeySnapshot[]> {
  return requestJson<RedisKeySnapshot[]>("/sandbox/redis/keys");
}

export async function executeRedisCommand(
  command: string,
  resetStore = false
): Promise<RedisCommandResult> {
  return requestJson<RedisCommandResult>("/sandbox/redis/execute", {
    method: "POST",
    body: JSON.stringify({ command, reset_store: resetStore }),
  });
}

export interface InterviewEvaluationResult {
  score_percent: number;
  matched_keywords: string[];
  missed_keywords: string[];
  strengths: string[];
  what_you_missed: string[];
  feedback_summary: string;
  improved_answer: string;
  created_at: string;
}

export async function evaluateInterviewAnswer(payload: {
  question_id: string;
  category: string;
  difficulty: string;
  question_text: string;
  user_answer: string;
  expected_keywords: string[];
  expected_answer: string;
  time_taken_seconds: number;
}): Promise<InterviewEvaluationResult> {
  return requestJson<InterviewEvaluationResult>("/interview/evaluate", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface ExplainItEvaluationResult {
  accuracy_score: number;
  clarity_score: number;
  completeness_score: number;
  overall_score: number;
  covered_concepts: string[];
  missing_concepts: string[];
  ready_for_interview: boolean;
  feedback_message: string;
  mental_model_tip: string;
  created_at: string;
}

export async function evaluateExplainIt(payload: {
  topic_id: string;
  topic_title: string;
  learner_explanation: string;
  required_concepts: string[];
  reference_explanation: string;
}): Promise<ExplainItEvaluationResult> {
  return requestJson<ExplainItEvaluationResult>("/interview/explain-it", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
