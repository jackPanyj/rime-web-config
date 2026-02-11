import { promises as fs } from 'fs';
import path from 'path';
import { getConfigPath } from '@/lib/rime/paths';

/**
 * Atomically write custom_phrase.txt with backup.
 */
export async function writeCustomPhrases(content: string): Promise<void> {
  const filepath = getConfigPath('custom_phrase.txt');
  const dir = path.dirname(filepath);

  await fs.mkdir(dir, { recursive: true });

  // Backup if exists
  try {
    await fs.access(filepath);
    await fs.copyFile(filepath, `${filepath}.bak`);
  } catch {
    // File doesn't exist yet
  }

  // Atomic write
  const tempPath = `${filepath}.tmp.${Date.now()}`;
  await fs.writeFile(tempPath, content, 'utf-8');
  await fs.rename(tempPath, filepath);
}
