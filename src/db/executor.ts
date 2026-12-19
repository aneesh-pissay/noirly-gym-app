/**
 * A tiny SQL executor interface. The app backs it with op-sqlite; tests back it
 * with sql.js (pure WebAssembly SQLite), so repositories run the same code in both.
 */
export type SqlParam = string | number | boolean | null;

export interface SqlExecutor {
  /** Runs a statement and returns rows as arrays of column values. */
  query(sql: string, params?: SqlParam[]): Promise<unknown[][]>;
  /** Runs a statement that returns no rows. */
  run(sql: string, params?: SqlParam[]): Promise<void>;
}

/**
 * Serializes calls so statements from different async flows never interleave
 * on the single SQLite connection.
 */
export function serialized(inner: SqlExecutor): SqlExecutor {
  let tail: Promise<unknown> = Promise.resolve();
  const enqueue = <T>(fn: () => Promise<T>): Promise<T> => {
    const next = tail.then(fn, fn);
    tail = next.catch(() => undefined);
    return next;
  };
  return {
    query: (sql, params) => enqueue(() => inner.query(sql, params)),
    run: (sql, params) => enqueue(() => inner.run(sql, params)),
  };
}
