import { promises as fs } from 'fs';
import { getConfigPath, getBaseFilename, getCustomFilename } from './paths';
import { parseYaml, parseYamlWithColors } from '@/lib/yaml/parser';

export interface ReadConfigResult {
  base: Record<string, unknown>;
  custom: Record<string, unknown>;
  customPatch: Record<string, unknown>;
}

/**
 * Read a base config file (e.g., default.yaml or rime_ice.schema.yaml)
 */
export async function readBaseConfig(basename: string): Promise<Record<string, unknown>> {
  const filename = getBaseFilename(basename);
  const filepath = getConfigPath(filename);
  try {
    const content = await fs.readFile(filepath, 'utf-8');
    return basename === 'squirrel'
      ? parseYamlWithColors(content)
      : parseYaml(content);
  } catch {
    return {};
  }
}

/**
 * Read a custom config file (e.g., default.custom.yaml)
 */
export async function readCustomConfig(basename: string): Promise<Record<string, unknown>> {
  const filename = getCustomFilename(basename);
  const filepath = getConfigPath(filename);
  try {
    const content = await fs.readFile(filepath, 'utf-8');
    const parsed = basename === 'squirrel'
      ? parseYamlWithColors(content)
      : parseYaml(content);
    return (parsed.patch as Record<string, unknown>) || {};
  } catch {
    return {};
  }
}

/**
 * Read both base and custom configs for a given basename.
 */
export async function readConfig(basename: string): Promise<ReadConfigResult> {
  const [base, customPatch] = await Promise.all([
    readBaseConfig(basename),
    readCustomConfig(basename),
  ]);
  return { base, custom: {}, customPatch };
}

/**
 * Read a raw file from Rime config directory
 */
export async function readRimeFile(filename: string): Promise<string> {
  const filepath = getConfigPath(filename);
  return fs.readFile(filepath, 'utf-8');
}

/**
 * Check if a file exists in the Rime config directory
 */
export async function rimeFileExists(filename: string): Promise<boolean> {
  const filepath = getConfigPath(filename);
  try {
    await fs.access(filepath);
    return true;
  } catch {
    return false;
  }
}
