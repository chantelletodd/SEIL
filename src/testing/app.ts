import { cleanup } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import fs from 'node:fs';
import path from 'node:path';

import { migrate, type Db } from '@/db/schema';
import { saveSettings } from '@/db/settings';

const appDir = path.resolve(__dirname, '../app');

// Loads every screen now. Otherwise the first test does it, and a slow computer can run out its time limit.
for (const file of fs.readdirSync(appDir, { recursive: true, encoding: 'utf8' })) {
  if (file.endsWith('.tsx') && !file.includes('+html')) require(path.join(appDir, file));
}

/** Opens the app as if from closed. Saved data stays. */
export async function openApp(initialUrl = '/') {
  await cleanup();
  delete (globalThis as { __seilDatabase?: unknown }).__seilDatabase;
  await renderRouter(appDir, { initialUrl });
}

/** Sets up a database for someone who has already seen the welcome. */
export async function skipWelcome(db: Db) {
  await migrate(db);
  await saveSettings(db, { onboarded: true });
}
