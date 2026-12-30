import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { InterviewSession } from "@/lib/types";

const IS_SERVERLESS = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), ".northstar-data")
  : path.join(process.cwd(), ".data");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");

// Process-level memory cache so rapid updates stay consistent even if filesystem is read-only
let memoryCache: Map<string, InterviewSession> | null = null;

async function ensureLoaded(): Promise<Map<string, InterviewSession>> {
  if (memoryCache) return memoryCache;
  memoryCache = new Map();
  try {
    const raw = await readFile(SESSIONS_FILE, "utf8");
    const parsed = JSON.parse(raw) as InterviewSession[];
    if (Array.isArray(parsed)) {
      for (const s of parsed) {
        if (s?.id) memoryCache.set(s.id, s);
      }
    }
  } catch {
    // File not created yet or read-only runtime
  }
  return memoryCache;
}

async function flush(map: Map<string, InterviewSession>) {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    const list = Array.from(map.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    await writeFile(SESSIONS_FILE, JSON.stringify(list, null, 2), "utf8");
  } catch {
    // Read-only serverless filesystem fallback relies on memory + client localStorage sync
  }
}

export async function listServerSessions(): Promise<InterviewSession[]> {
  const map = await ensureLoaded();
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function getServerSession(id: string): Promise<InterviewSession | undefined> {
  const map = await ensureLoaded();
  return map.get(id);
}

export async function saveServerSession(session: InterviewSession): Promise<InterviewSession> {
  const map = await ensureLoaded();
  map.set(session.id, session);
  await flush(map);
  return session;
}

export async function deleteServerSession(id: string): Promise<boolean> {
  const map = await ensureLoaded();
  const existed = map.delete(id);
  if (existed) await flush(map);
  return existed;
}
