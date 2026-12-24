import type { Db } from './schema';

// They run one after another, so two quick taps can't overlap.
let last: Promise<unknown> = Promise.resolve();

/** Runs several changes together. If any of them fails, none are kept. */
export function inTransaction(db: Db, work: () => Promise<void>): Promise<void> {
  const run = last.then(() => db.withTransactionAsync(work));
  last = run.catch(() => {});
  return run;
}
