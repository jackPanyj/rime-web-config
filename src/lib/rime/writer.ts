import { promises as fs } from 'fs';
import path from 'path';
import { getConfigPath, getCustomFilename } from './paths';
import { serializePatch } from '@/lib/yaml/serializer';

/**
 * Atomically write a custom.yaml file with backup.
 */
export async function writeCustomConfig(
  basename: string,
  patch: Record<string, unknown>
): Promise<void> {
  const filename = getCustomFilename(basename);
  const filepath = getConfigPath(filename);
  const dir = path.dirname(filepath);

  // Ensure directory exists
  await fs.mkdir(dir, { recursive: true });

  // Create backup if file exists
  try {
    await fs.access(filepath);
    await fs.copyFile(filepath, `${filepath}.bak`);
  } catch {
    // File doesn't exist yet, no backup needed
  }

  // Serialize the patch
  const content = serializePatch(patch);

  // Atomic write: write to temp file, then rename
  const tempPath = `${filepath}.tmp.${Date.now()}`;
  await fs.writeFile(tempPath, content, 'utf-8');
  await fs.rename(tempPath, filepath);
}
