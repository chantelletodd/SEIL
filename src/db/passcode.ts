import { announceSavedChange } from './changes';
import type { Db } from './schema';
import { inTransaction } from './transaction';

// The passcode hides entries from someone holding the phone. The entries themselves are stored as
// ordinary text, so this is not encryption and the app must never say it is.

export const passcodeLength = 4;

const toHex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

/** Scrambles a passcode, so the digits themselves are never saved. Needs https or localhost, as saving does. */
async function scramble(code: string, salt: string): Promise<string> {
  const encode = (text: string) => new TextEncoder().encode(text);
  const key = await crypto.subtle.importKey('raw', encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encode(salt), iterations: 100_000 },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

async function load(db: Db): Promise<string | null> {
  const row = await db.getFirstAsync<{ passcode: string | null }>('SELECT passcode FROM settings WHERE id = 1');
  return row?.passcode ?? null;
}

export async function hasPasscode(db: Db): Promise<boolean> {
  return (await load(db)) !== null;
}

export async function savePasscode(db: Db, code: string): Promise<void> {
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  await db.runAsync('UPDATE settings SET passcode = ? WHERE id = 1', [`${salt}:${await scramble(code, salt)}`]);
}

export async function checkPasscode(db: Db, code: string): Promise<boolean> {
  const [salt, expected] = (await load(db))?.split(':') ?? [];
  return salt !== undefined && expected !== undefined && (await scramble(code, salt)) === expected;
}

/** For a forgotten passcode: deletes every locked entry along with it. This can't be undone. */
export async function startAgain(db: Db): Promise<void> {
  await inTransaction(db, async () => {
    await db.runAsync('DELETE FROM journal_entry WHERE locked = 1');
    await db.runAsync('UPDATE settings SET passcode = NULL WHERE id = 1');
  });
  announceSavedChange();
}
