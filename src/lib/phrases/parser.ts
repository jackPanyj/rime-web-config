import type { CustomPhrase, CustomPhrasesData } from '@/types/phrases';

const DEFAULT_HEADER = `# Rime custom phrase
# encoding: utf-8
#
# format: phrase<TAB>code<TAB>weight
#
`;

export function parseCustomPhrases(content: string): CustomPhrasesData {
  const lines = content.split('\n');
  const headerLines: string[] = [];
  const entries: CustomPhrase[] = [];
  let headerDone = false;

  for (const line of lines) {
    if (!headerDone) {
      if (line.startsWith('#') || line.trim() === '') {
        headerLines.push(line);
        continue;
      }
      headerDone = true;
    }

    const trimmed = line.trim();
    if (trimmed === '' || trimmed.startsWith('#')) continue;

    const parts = trimmed.split('\t');
    if (parts.length < 2) continue;

    const entry: CustomPhrase = {
      id: crypto.randomUUID(),
      phrase: parts[0],
      code: parts[1],
    };

    if (parts.length >= 3 && parts[2] !== '') {
      const w = parseInt(parts[2], 10);
      if (!isNaN(w)) entry.weight = w;
    }

    entries.push(entry);
  }

  const header = headerLines.length > 0 ? headerLines.join('\n') + '\n' : DEFAULT_HEADER;
  return { header, entries };
}

export function createEmptyPhrasesData(): CustomPhrasesData {
  return { header: DEFAULT_HEADER, entries: [] };
}

export function serializeCustomPhrases(data: CustomPhrasesData): string {
  const lines: string[] = [data.header.trimEnd()];

  for (const entry of data.entries) {
    const parts = [entry.phrase, entry.code];
    if (entry.weight != null) parts.push(String(entry.weight));
    lines.push(parts.join('\t'));
  }

  return lines.join('\n') + '\n';
}
