// Tiny runtime contract helpers (zod-style, no dependency). A contract turns unknown JSON into a typed value or
// a list of precise errors, so a malformed CMS response can never reach a page as `undefined` somewhere deep.
export type Result<T> = { ok: true; value: T } | { ok: false; errors: string[] };
export type Contract<T> = (x: unknown, path?: string) => Result<T>;

const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = (path: string, msg: string): Result<never> => ({ ok: false, errors: [`${path || "value"}: ${msg}`] });

export const string = (opts: { min?: number; max?: number; pattern?: RegExp } = {}): Contract<string> => (x, p = "") => {
  if (typeof x !== "string") return fail(p, "expected a string");
  if (opts.min !== undefined && x.length < opts.min) return fail(p, `shorter than ${opts.min}`);
  if (opts.max !== undefined && x.length > opts.max) return fail(p, `longer than ${opts.max}`);
  if (opts.pattern && !opts.pattern.test(x)) return fail(p, "has an unexpected format");
  return ok(x);
};

export const number = (opts: { int?: boolean; min?: number } = {}): Contract<number> => (x, p = "") => {
  if (typeof x !== "number" || !Number.isFinite(x)) return fail(p, "expected a number");
  if (opts.int && !Number.isInteger(x)) return fail(p, "expected an integer");
  if (opts.min !== undefined && x < opts.min) return fail(p, `below ${opts.min}`);
  return ok(x);
};

export const boolean: Contract<boolean> = (x, p = "") => (typeof x === "boolean" ? ok(x) : fail(p, "expected true/false"));

export const literal = <T extends string>(...values: T[]): Contract<T> => (x, p = "") =>
  typeof x === "string" && (values as string[]).includes(x) ? ok(x as T) : fail(p, `expected one of ${values.join(", ")}`);

export const optional = <T>(c: Contract<T>): Contract<T | undefined> => (x, p = "") => (x === undefined || x === null ? ok(undefined) : c(x, p));

export const array = <T>(c: Contract<T>, opts: { max?: number } = {}): Contract<T[]> => (x, p = "") => {
  if (!Array.isArray(x)) return fail(p, "expected a list");
  if (opts.max !== undefined && x.length > opts.max) return fail(p, `more than ${opts.max} items`);
  const out: T[] = []; const errors: string[] = [];
  x.forEach((item, i) => { const r = c(item, `${p}[${i}]`); if (r.ok) out.push(r.value); else errors.push(...r.errors); });
  return errors.length ? { ok: false, errors } : ok(out);
};

type Shape = Record<string, Contract<unknown>>;
type Infer<S extends Shape> = { [K in keyof S]: S[K] extends Contract<infer T> ? T : never };

/** Object contract. Unknown keys are dropped, so extra CMS fields never leak into the page. */
export const object = <S extends Shape>(shape: S): Contract<Infer<S>> => (x, p = "") => {
  if (!x || typeof x !== "object" || Array.isArray(x)) return fail(p, "expected an object");
  const src = x as Record<string, unknown>;
  const out: Record<string, unknown> = {}; const errors: string[] = [];
  for (const [k, c] of Object.entries(shape)) {
    const r = c(src[k], p ? `${p}.${k}` : k);
    if (r.ok) { if (r.value !== undefined) out[k] = r.value; } else errors.push(...r.errors);
  }
  return errors.length ? { ok: false, errors } : ok(out as Infer<S>);
};

/** Keep the valid items of a list and report the invalid ones (one bad post must not hide the others). */
export function partition<T>(c: Contract<T>, list: unknown[], label: string): { items: T[]; rejected: string[] } {
  const items: T[] = []; const rejected: string[] = [];
  list.forEach((x, i) => { const r = c(x, `${label}[${i}]`); if (r.ok) items.push(r.value); else rejected.push(...r.errors); });
  return { items, rejected };
}
