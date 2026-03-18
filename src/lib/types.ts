// Token usage
export interface TokenUsageRecord {
  id: number;
  session_id: string;
  project_name: string;
  provider: string;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cache_read_tokens: number;
  cache_write_tokens: number;
  cost_cents: number;
  created_at: number;
}

export interface DailyStats {
  date: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  cost_cents: number;
  api_calls: number;
}

export interface ProviderStats {
  provider: string;
  total_tokens: number;
  total_cost_cents: number;
  call_count: number;
}

export interface ModelStats {
  model: string;
  provider: string;
  total_tokens: number;
  total_cost_cents: number;
  call_count: number;
}

// API calls
export interface ApiCallRecord {
  id: number;
  session_id: string;
  provider: string;
  model: string;
  latency_ms: number;
  status: string;
  error_message: string | null;
  created_at: number;
}

// Sessions
export interface SessionRecord {
  id: string;
  project_name: string;
  project_path: string;
  provider: string;
  model: string;
  status: "idle" | "streaming" | "tool_executing" | "completed" | "error";
  pid: number | null;
  total_tokens: number;
  total_cost_cents: number;
  message_count: number;
  started_at: number;
  last_active_at: number;
}

// Projects
export interface ProjectRecord {
  id: string;
  name: string;
  path: string;
  description: string;
  source: "local" | "git" | "npm" | "template";
  source_url: string;
  language: string;
  framework: string;
  status: "active" | "archived" | "error";
  last_opened_at: number;
  created_at: number;
}

// Skills
export interface SkillRecord {
  id: string;
  name: string;
  description: string;
  source: string;
  source_type: "skill" | "plugin" | "extension";
  file_path: string;
  version: string;
  enabled: number;
  install_count: number;
  last_used_at: number | null;
  installed_at: number;
}

// Budget alerts
export interface BudgetAlert {
  id: number;
  name: string;
  budget_cents: number;
  period: "daily" | "weekly" | "monthly";
  provider: string;
  enabled: number;
  created_at: number;
}

// Dashboard summary
export interface DashboardSummary {
  today_tokens: number;
  today_cost_cents: number;
  today_api_calls: number;
  month_tokens: number;
  month_cost_cents: number;
  month_api_calls: number;
  active_sessions: number;
  total_projects: number;
  total_skills: number;
  avg_latency_ms: number;
  error_rate: number;
}
