import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db/schema";
import { v4 as uuid } from "uuid";

export async function GET() {
  const db = getDb();
  const projects = db.prepare("SELECT * FROM projects ORDER BY last_opened_at DESC").all();
  return NextResponse.json(projects);
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const id = body.id || uuid();

  db.prepare(`
    INSERT INTO projects (id, name, path, description, source, source_url, language, framework, status, created_at, last_opened_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)
  `).run(id, body.name, body.path, body.description || "", body.source || "local", body.source_url || "", body.language || "", body.framework || "", Date.now(), Date.now());

  return NextResponse.json({ id });
}

export async function DELETE(req: NextRequest) {
  const db = getDb();
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
