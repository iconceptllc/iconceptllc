// Enquiry delivery behind small interfaces. Production sends an email and stores nothing (see email.ts).
// For local tests there are two mocks: FileStore writes .data/enquiries.jsonl (git-ignored) and MockNotifier
// appends to .data/notifications.log. Neither ever contacts an external system.
import "server-only";
import { promises as fs, existsSync } from "node:fs";
import path from "node:path";
import type { EnquiryInput } from "./schema";
import { emailNotifier } from "./email";

export type StoredEnquiry = Omit<EnquiryInput, "website"> & { reference: string; receivedAt: string; notifiedAt: string | null };

export interface EnquiryStore {
  /** Returns the existing record when the submissionId was already stored (idempotent). */
  findBySubmissionId(id: string): Promise<StoredEnquiry | null>;
  insert(e: StoredEnquiry): Promise<{ inserted: boolean; record: StoredEnquiry }>;
  markNotified(id: string, at: string): Promise<void>;
}

export interface Notifier {
  notify(e: StoredEnquiry): Promise<void>;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_FILE = path.join(DATA_DIR, "enquiries.jsonl");
const NOTIFY_FILE = path.join(DATA_DIR, "notifications.log");
/** Local tests switch failures on with an env var at start-up or a flag file in .data/ while running. */
const failing = (name: "MOCK_STORE_FAIL" | "MOCK_NOTIFY_FAIL") => process.env[name] === "1" || existsSync(path.join(DATA_DIR, name));

/** Local JSON-lines store with an in-process lock so concurrent duplicate submits insert once. */
class FileStore implements EnquiryStore {
  private lock: Promise<unknown> = Promise.resolve();
  private serial<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.lock.then(fn, fn);
    this.lock = run.catch(() => undefined);
    return run;
  }
  private async readAll(): Promise<StoredEnquiry[]> {
    try {
      const raw = await fs.readFile(STORE_FILE, "utf8");
      return raw.split("\n").filter(Boolean).map((l) => JSON.parse(l) as StoredEnquiry);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw e;
    }
  }
  async findBySubmissionId(id: string) {
    return (await this.readAll()).findLast((r) => r.submissionId === id) ?? null;
  }
  insert(e: StoredEnquiry) {
    return this.serial(async () => {
      const existing = await this.findBySubmissionId(e.submissionId);
      if (existing) return { inserted: false, record: existing };
      if (failing("MOCK_STORE_FAIL")) throw new Error("Mock store failure (MOCK_STORE_FAIL)");
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.appendFile(STORE_FILE, JSON.stringify(e) + "\n", "utf8");
      return { inserted: true, record: e };
    });
  }
  markNotified(id: string, at: string) {
    return this.serial(async () => {
      const all = await this.readAll();
      const next = all.map((r) => (r.submissionId === id ? { ...r, notifiedAt: at } : r));
      await fs.writeFile(STORE_FILE, next.map((r) => JSON.stringify(r)).join("\n") + "\n", "utf8");
    });
  }
}

class MockNotifier implements Notifier {
  async notify(e: StoredEnquiry) {
    if (failing("MOCK_NOTIFY_FAIL")) throw new Error("Mock notification failure (MOCK_NOTIFY_FAIL)");
    await fs.mkdir(DATA_DIR, { recursive: true });
    // Reference and routing only: the log never repeats the visitor's message or contact details.
    await fs.appendFile(NOTIFY_FILE, `${new Date().toISOString()} would notify team: ${e.reference} (${e.kind}, service=${e.service || "none"}, source=${e.source || "?"})\n`, "utf8");
  }
}

let store: EnquiryStore | null = null;
let notifier: Notifier | null = null;

/**
 * The configured backend, or null when none is configured (the API then answers 503 and the form offers email,
 * phone and WhatsApp).
 *   ENQUIRY_BACKEND=email – production: the enquiry is emailed and not stored (needs the EMAILJS_* settings).
 *   ENQUIRY_BACKEND=mock  – local tests only: writes to .data/, sends nothing, refused on Vercel.
 */
export function backend(): { store: EnquiryStore; notifier: Notifier } | { store: null; notifier: Notifier } | null {
  if (process.env.ENQUIRY_BACKEND === "email") {
    const email = emailNotifier();
    return email && { store: null, notifier: email };
  }
  if (process.env.ENQUIRY_BACKEND !== "mock" || process.env.VERCEL) return null;
  store ??= new FileStore();
  notifier ??= new MockNotifier();
  return { store, notifier };
}

export function referenceFor(id: string) {
  return `ICN-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
}
