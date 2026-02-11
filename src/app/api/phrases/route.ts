import { NextRequest, NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import { z } from 'zod';
import { getConfigPath } from '@/lib/rime/paths';
import { parseCustomPhrases, createEmptyPhrasesData, serializeCustomPhrases } from '@/lib/phrases/parser';
import { writeCustomPhrases } from '@/lib/phrases/writer';
import type { ApiResponse } from '@/types/api';
import type { CustomPhrasesData } from '@/types/phrases';

const entrySchema = z.object({
  phrase: z.string().min(1),
  code: z.string().min(1),
  weight: z.number().int().optional(),
});

const putSchema = z.object({
  header: z.string(),
  entries: z.array(entrySchema),
});

export async function GET(): Promise<NextResponse<ApiResponse<CustomPhrasesData>>> {
  try {
    const filepath = getConfigPath('custom_phrase.txt');
    let content: string;
    try {
      content = await fs.readFile(filepath, 'utf-8');
    } catch {
      // File doesn't exist, return empty
      const empty = createEmptyPhrasesData();
      return NextResponse.json({ success: true, data: empty });
    }

    const data = parseCustomPhrases(content);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Failed to read phrases: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest): Promise<NextResponse<ApiResponse>> {
  try {
    const body = await request.json();
    const parsed = putSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: `Invalid request body: ${parsed.error.message}` },
        { status: 400 }
      );
    }

    const content = serializeCustomPhrases({
      header: parsed.data.header,
      entries: parsed.data.entries.map((e, i) => ({ ...e, id: String(i) })),
    });

    await writeCustomPhrases(content);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Failed to write phrases: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}
