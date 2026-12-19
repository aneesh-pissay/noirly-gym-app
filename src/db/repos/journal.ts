import { desc, eq } from 'drizzle-orm';
import { getDb } from '../index';
import { newId } from '../id';
import { journalEntries, type JournalEntryRow } from '../schema';

export type JournalInput = {
  date: string;
  title?: string | null;
  body: string;
  mood?: number | null;
  sessionId?: string | null;
};

export async function listJournal(): Promise<JournalEntryRow[]> {
  return getDb()
    .select()
    .from(journalEntries)
    .orderBy(desc(journalEntries.date), desc(journalEntries.createdAt));
}

export async function getJournalEntry(id: string): Promise<JournalEntryRow | undefined> {
  const rows = await getDb()
    .select()
    .from(journalEntries)
    .where(eq(journalEntries.id, id))
    .limit(1);
  return rows[0];
}

function clean(input: JournalInput) {
  const mood = input.mood == null ? null : Math.min(5, Math.max(1, Math.round(input.mood)));
  return {
    date: input.date,
    title: input.title?.trim() || null,
    body: input.body,
    mood,
    sessionId: input.sessionId ?? null,
  };
}

export async function saveJournalEntry(input: JournalInput, id?: string): Promise<string> {
  const db = getDb();
  if (id) {
    await db.update(journalEntries).set(clean(input)).where(eq(journalEntries.id, id));
    return id;
  }
  const newEntryId = newId();
  await db
    .insert(journalEntries)
    .values({ id: newEntryId, createdAt: Date.now(), ...clean(input) });
  return newEntryId;
}

export async function deleteJournalEntry(id: string): Promise<void> {
  await getDb().delete(journalEntries).where(eq(journalEntries.id, id));
}
