import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db/schema";
import { v4 as uuid } from "uuid";

export async function GET() {
  const db = getDb();
  const skills = db.prepare("SELECT * FROM skills ORDER BY installed_at DESC").all();
  return NextResponse.json(skills);
}

export async function POST(req: NextRequest) {
  const db = getDb();
  const body = await req.json();
  const id = body.id || uuid();

  db.prepare(`
    INSERT OR REPLACE INTO skills (id, name, description, source, source_type, file_path, version, enabled, installed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)
  `).run(id, body.name, body.description || "", body.source || "local", body.source_type || "skill", body.file_path || "", body.version || "1.0.0", Date.now());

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
    db.prepare(`UPDATE skills SET ${sets} WHERE id = ?`).run(...values, id);
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const db = getDb();
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  db.prepare("DELETE FROM skills WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}
