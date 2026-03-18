import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DB_DIR = path.join(process.env.HOME || "~", ".openclaw", "db");
const DB_PATH = path.join(DB_DIR, "openclaw.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;

  fs.mkdirSync(DB_DIR, { recursive: true });
  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");

  // Token usage tracking
  _db.exec(`
    CREATE TABLE IF NOT EXISTS token_usage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      project_name TEXT DEFAULT '',
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      input_tokens INTEGER DEFAULT 0,
      output_tokens INTEGER DEFAULT 0,
      cache_read_tokens INTEGER DEFAULT 0,
      cache_write_tokens INTEGER DEFAULT 0,
      cost_cents REAL DEFAULT 0,
      created_at INTEGER DEFAULT (unixepoch() * 1000)
    );
    CREATE INDEX IF NOT EXISTS idx_token_usage_created ON token_usage(created_at);
    CREATE INDEX IF NOT EXISTS idx_token_usage_project ON token_usage(project_name);
    CREATE INDEX IF NOT EXISTS idx_token_usage_provider ON token_usage(provider);
  `);

  // API call tracking
  _db.exec(`
    CREATE TABLE IF NOT EXISTS api_calls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      model TEXT NOT NULL,
      latency_ms INTEGER DEFAULT 0,
      status TEXT DEFAULT 'success',
      error_message TEXT,
      created_at INTEGER DEFAULT (unixepoch() * 1000)
    );
    CREATE INDEX IF NOT EXISTS idx_api_calls_created ON api_calls(created_at);
  `);

  // Sessions (agent sessions)
  _db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      project_name TEXT DEFAULT '',
      project_path TEXT DEFAULT '',
      provider TEXT DEFAULT '',
      model TEXT DEFAULT '',
      status TEXT DEFAULT 'idle',
      pid INTEGER,
      total_tokens INTEGER DEFAULT 0,
      total_cost_cents REAL DEFAULT 0,
      message_count INTEGER DEFAULT 0,
      started_at INTEGER DEFAULT (unixepoch() * 1000),
      last_active_at INTEGER DEFAULT (unixepoch() * 1000)
    );
  `);

  // Projects
  _db.exec(`
    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      path TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      source TEXT DEFAULT 'local',
      source_url TEXT DEFAULT '',
      language TEXT DEFAULT '',
      framework TEXT DEFAULT '',
      status TEXT DEFAULT 'active',
      last_opened_at INTEGER DEFAULT (unixepoch() * 1000),
      created_at INTEGER DEFAULT (unixepoch() * 1000)
    );
  `);

  // Skills
  _db.exec(`
    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      source TEXT DEFAULT 'local',
      source_type TEXT DEFAULT 'skill',
      file_path TEXT DEFAULT '',
      version TEXT DEFAULT '1.0.0',
      enabled INTEGER DEFAULT 1,
      install_count INTEGER DEFAULT 0,
      last_used_at INTEGER,
      installed_at INTEGER DEFAULT (unixepoch() * 1000)
    );
  `);

  // Budget alerts
  _db.exec(`
    CREATE TABLE IF NOT EXISTS budget_alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      budget_cents REAL NOT NULL,
      period TEXT DEFAULT 'monthly',
      provider TEXT DEFAULT '',
      enabled INTEGER DEFAULT 1,
      created_at INTEGER DEFAULT (unixepoch() * 1000)
    );
  `);

  // Seed demo data if empty
  const count = _db.prepare("SELECT COUNT(*) as c FROM token_usage").get() as { c: number };
  if (count.c === 0) {
    seedDemoData(_db);
  }

  return _db;
}

function seedDemoData(db: Database.Database) {
  const now = Date.now();
  const DAY = 86400000;
  const providers = ["anthropic", "openai", "google"];
  const models: Record<string, string[]> = {
    anthropic: ["claude-sonnet-4-20250514", "claude-opus-4-5"],
    openai: ["gpt-4o", "o3-mini"],
    google: ["gemini-2.5-pro"],
  };

  const insertToken = db.prepare(`
    INSERT INTO token_usage (session_id, project_name, provider, model, input_tokens, output_tokens, cache_read_tokens, cost_cents, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertApiCall = db.prepare(`
    INSERT INTO api_calls (session_id, provider, model, latency_ms, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const projects = ["openclaw-dashboard", "my-website", "api-server", "mobile-app"];

  const txn = db.transaction(() => {
    // Generate 30 days of data
    for (let d = 29; d >= 0; d--) {
      const dayTs = now - d * DAY;
      const callsPerDay = 5 + Math.floor(Math.random() * 20);

      for (let c = 0; c < callsPerDay; c++) {
        const provider = providers[Math.floor(Math.random() * providers.length)];
        const modelList = models[provider];
        const model = modelList[Math.floor(Math.random() * modelList.length)];
        const project = projects[Math.floor(Math.random() * projects.length)];
        const sessionId = `sess_${d}_${c}`;
        const ts = dayTs + Math.floor(Math.random() * DAY);

        const inputTokens = 500 + Math.floor(Math.random() * 5000);
        const outputTokens = 200 + Math.floor(Math.random() * 3000);
        const cacheRead = Math.floor(Math.random() * inputTokens * 0.5);

        // Rough cost calculation
        let costCents = 0;
        if (provider === "anthropic") {
          costCents = (inputTokens * 0.003 + outputTokens * 0.015) / 10;
        } else if (provider === "openai") {
          costCents = (inputTokens * 0.0025 + outputTokens * 0.01) / 10;
        } else {
          costCents = (inputTokens * 0.00125 + outputTokens * 0.005) / 10;
        }

        insertToken.run(sessionId, project, provider, model, inputTokens, outputTokens, cacheRead, costCents, ts);

        const latency = 200 + Math.floor(Math.random() * 3000);
        const status = Math.random() > 0.05 ? "success" : "error";
        insertApiCall.run(sessionId, provider, model, latency, status, ts);
      }
    }
  });
  txn();

  // Seed projects
  const insertProject = db.prepare(`
    INSERT OR IGNORE INTO projects (id, name, path, description, source, language, framework, created_at, last_opened_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const projectData = [
    { id: "proj_1", name: "openclaw-dashboard", path: "/Users/haochen/openclaw-dashboard", desc: "OpenClaw 操作系统级仪表盘", lang: "TypeScript", fw: "Next.js" },
    { id: "proj_2", name: "my-website", path: "/Users/haochen/my-website", desc: "个人网站项目", lang: "TypeScript", fw: "React" },
    { id: "proj_3", name: "api-server", path: "/Users/haochen/api-server", desc: "后端 API 服务", lang: "TypeScript", fw: "Express" },
    { id: "proj_4", name: "mobile-app", path: "/Users/haochen/mobile-app", desc: "移动端应用", lang: "TypeScript", fw: "React Native" },
  ];

  projectData.forEach((p) => {
    insertProject.run(p.id, p.name, p.path, p.desc, "local", p.lang, p.fw, now - Math.floor(Math.random() * 30 * DAY), now - Math.floor(Math.random() * 3 * DAY));
  });

  // Seed skills
  const insertSkill = db.prepare(`
    INSERT OR IGNORE INTO skills (id, name, description, source, source_type, enabled, installed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const skillsData = [
    { id: "memos-memory-guide", name: "MemOS Memory Guide", desc: "长期记忆搜索与管理", source: "memos-local-openclaw-plugin", type: "plugin" },
    { id: "code-review", name: "Code Review", desc: "代码审查最佳实践", source: "community", type: "skill" },
    { id: "git-workflow", name: "Git Workflow", desc: "Git 工作流自动化", source: "community", type: "skill" },
    { id: "test-generator", name: "Test Generator", desc: "自动生成单元测试", source: "local", type: "skill" },
    { id: "deploy-helper", name: "Deploy Helper", desc: "部署流程助手", source: "community", type: "skill" },
    { id: "doc-writer", name: "Doc Writer", desc: "文档自动生成", source: "local", type: "skill" },
  ];

  skillsData.forEach((s) => {
    insertSkill.run(s.id, s.name, s.desc, s.source, s.type, 1, now - Math.floor(Math.random() * 20 * DAY));
  });

  // Seed sessions
  const insertSession = db.prepare(`
    INSERT OR IGNORE INTO sessions (id, project_name, project_path, provider, model, status, total_tokens, total_cost_cents, message_count, started_at, last_active_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sessionData = [
    { id: "sess_active_1", project: "openclaw-dashboard", path: "/Users/haochen/openclaw-dashboard", provider: "anthropic", model: "claude-sonnet-4-20250514", status: "streaming", tokens: 45000, cost: 8.5, msgs: 12 },
    { id: "sess_active_2", project: "api-server", path: "/Users/haochen/api-server", provider: "openai", model: "gpt-4o", status: "idle", tokens: 23000, cost: 4.2, msgs: 8 },
    { id: "sess_active_3", project: "my-website", path: "/Users/haochen/my-website", provider: "anthropic", model: "claude-opus-4-5", status: "tool_executing", tokens: 67000, cost: 15.3, msgs: 20 },
    { id: "sess_done_1", project: "mobile-app", path: "/Users/haochen/mobile-app", provider: "google", model: "gemini-2.5-pro", status: "completed", tokens: 12000, cost: 1.8, msgs: 5 },
  ];

  sessionData.forEach((s) => {
    insertSession.run(s.id, s.project, s.path, s.provider, s.model, s.status, s.tokens, s.cost, s.msgs, now - Math.floor(Math.random() * 2 * DAY), now - Math.floor(Math.random() * 3600000));
  });
}
