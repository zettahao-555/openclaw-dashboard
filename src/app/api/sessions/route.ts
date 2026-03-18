import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db/schema";
import { v4 as uuid } from "uuid";

export async function GET() {
  const db = getDb();
  const sessions = db.prepare(`
    SELECT * FROM sessions ORDER BY last_active_at DESC
  `).all();
  return NextResponse.json(sessions);
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const id = body.id || uuid();

  db.prepare(`
    INSERT INTO sessions (id, project_name, project_path, provider, model, status, pid, started_at, last_active_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, body.project_name || "", body.project_path || "", body.provider || "", body.model || "", "idle", body.pid || null, Date.now(), Date.now());

  return NextResponse.json({ id });
}

export async function PATCH(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const { id, ...updates } = body;

  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const fields = Object.keys(updates);
  const sets = fields.map((f) => `${f} = ?`).join(", ");
  const values = fields.map((f) => updates[f]);

  if (fields.length > 0) {
    db.prepare(`UPDATE sessions SET ${sets}, last_active_at = ? WHERE id = ?`).run(...values, Date.now(), id);
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const db = getDb();
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  db.prepare("DELETE FROM sessions WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
