import { promises as fs } from 'fs';
import path from 'path';
import { getRimeConfigDir } from './paths';
import { parseYaml } from '@/lib/yaml/parser';

export interface SchemaMetadata {
  schemaId: string;
  name: string;
  version: string;
  author: string[];
  description: string;
  switches: SchemaSwitch[];
  hasFuzzyPinyin: boolean;
}

export interface SchemaSwitch {
  name: string;
  states?: string[];
  reset?: number;
  abbrev?: string[];
}

/**
 * Discover all *.schema.yaml files and extract metadata.
 */
export async function discoverSchemas(): Promise<SchemaMetadata[]> {
  const configDir = getRimeConfigDir();
  const files = await fs.readdir(configDir);
  const schemaFiles = files.filter(f => f.endsWith('.schema.yaml'));

  const schemas = await Promise.all(
    schemaFiles.map(async (file) => {
      try {
        const content = await fs.readFile(path.join(configDir, file), 'utf-8');
        return parseSchemaMetadata(content);
      } catch {
        return null;
      }
    })
  );

  return schemas.filter((s): s is SchemaMetadata => s !== null);
}

function parseSchemaMetadata(content: string): SchemaMetadata | null {
  const parsed = parseYaml(content);
  const schema = parsed.schema as Record<string, unknown> | undefined;
  if (!schema?.schema_id) return null;

  const switches = (parsed.switches as SchemaSwitch[]) || [];
  const speller = parsed.speller as Record<string, unknown> | undefined;
  const algebra = (speller?.algebra as string[]) || [];
  const hasFuzzyPinyin = algebra.some(rule => rule.startsWith('# - derive/'));

  return {
    schemaId: schema.schema_id as string,
    name: (schema.name as string) || (schema.schema_id as string),
    version: (schema.version as string) || '',
    author: Array.isArray(schema.author) ? schema.author as string[] : [],
    description: (schema.description as string) || '',
    switches,
    hasFuzzyPinyin,
  };
}

/**
 * Read the full speller/algebra rules from a schema.
 */
export async function readSchemaAlgebra(schemaId: string): Promise<string[]> {
  const configDir = getRimeConfigDir();
  const filepath = path.join(configDir, `${schemaId}.schema.yaml`);
  try {
    const content = await fs.readFile(filepath, 'utf-8');
    const parsed = parseYaml(content);
    const speller = parsed.speller as Record<string, unknown> | undefined;
    return (speller?.algebra as string[]) || [];
  } catch {
    return [];
  }
}
