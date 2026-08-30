import { query, execute, getPool } from './db';
import { Presentation, PresentationFormData } from './types';

export interface PresentationRow {
  id: string;
  title: string;
  description: string;
  github_url: string;
  entry_point: string;
  visible: boolean;
  created_at: string;
  updated_at: string;
}

let schemaPromise: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = execute(`
      CREATE TABLE IF NOT EXISTS presentations (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        github_url TEXT NOT NULL,
        entry_point TEXT NOT NULL DEFAULT 'index.html',
        visible BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

async function ready(): Promise<void> {
  await ensureSchema();
}

function mapRow(row: PresentationRow): Presentation {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    githubUrl: row.github_url,
    entryPoint: row.entry_point,
    visible: row.visible,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getPresentations(): Promise<Presentation[]> {
  await ready();
  const rows = await query<PresentationRow>(
    'SELECT * FROM presentations ORDER BY created_at DESC'
  );
  return rows.map(mapRow);
}

export async function getVisiblePresentations(): Promise<Presentation[]> {
  await ready();
  const rows = await query<PresentationRow>(
    'SELECT * FROM presentations WHERE visible = TRUE ORDER BY created_at DESC'
  );
  return rows.map(mapRow);
}

export async function getPresentationById(id: string): Promise<Presentation | null> {
  await ready();
  const rows = await query<PresentationRow>(
    'SELECT * FROM presentations WHERE id = $1',
    [id]
  );
  return rows.length > 0 ? mapRow(rows[0]) : null;
}

export async function createPresentation(data: PresentationFormData): Promise<Presentation> {
  await ready();
  const now = new Date().toISOString();
  const newPresentation: Presentation = {
    id: crypto.randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  await execute(
    `INSERT INTO presentations (id, title, description, github_url, entry_point, visible, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      newPresentation.id,
      newPresentation.title,
      newPresentation.description,
      newPresentation.githubUrl,
      newPresentation.entryPoint,
      newPresentation.visible,
      newPresentation.createdAt,
      newPresentation.updatedAt,
    ]
  );

  return newPresentation;
}

export async function updatePresentation(
  id: string,
  data: Partial<PresentationFormData>
): Promise<Presentation | null> {
  await ready();
  const existing = await getPresentationById(id);
  if (!existing) return null;

  const updated: Presentation = {
    ...existing,
    ...data,
    updatedAt: new Date().toISOString(),
  };

  await execute(
    `UPDATE presentations
     SET title = $1, description = $2, github_url = $3, entry_point = $4, visible = $5, updated_at = $6
     WHERE id = $7`,
    [
      updated.title,
      updated.description,
      updated.githubUrl,
      updated.entryPoint,
      updated.visible,
      updated.updatedAt,
      id,
    ]
  );

  return updated;
}

export async function deletePresentation(id: string): Promise<boolean> {
  await ready();
  const result = await getPool().query('DELETE FROM presentations WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}