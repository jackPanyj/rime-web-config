import { NextRequest, NextResponse } from 'next/server';
import { readConfig, readBaseConfig, readCustomConfig } from '@/lib/rime/reader';
import { writeCustomConfig } from '@/lib/rime/writer';
import { mergeConfigs } from '@/lib/rime/merger';
import { z } from 'zod';
import type { ApiResponse } from '@/types/api';

const writeSchema = z.object({
  patch: z.record(z.string(), z.unknown()),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
): Promise<NextResponse<ApiResponse>> {
  const { filename } = await params;
  const basename = filename.replace('.custom.yaml', '').replace('.yaml', '');
  const type = request.nextUrl.searchParams.get('type') || 'all';

  try {
    if (type === 'base') {
      const base = await readBaseConfig(basename);
      return NextResponse.json({ success: true, data: { base } });
    }
    if (type === 'custom') {
      const customPatch = await readCustomConfig(basename);
      return NextResponse.json({ success: true, data: { customPatch } });
    }
    if (type === 'merged') {
      const { base, customPatch } = await readConfig(basename);
      const merged = mergeConfigs(base, customPatch);
      return NextResponse.json({ success: true, data: { merged } });
    }

    // Default: return all
    const { base, customPatch } = await readConfig(basename);
    return NextResponse.json({
      success: true,
      data: { base, customPatch },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Failed to read config: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
): Promise<NextResponse<ApiResponse>> {
  const { filename } = await params;
  const basename = filename.replace('.custom.yaml', '').replace('.yaml', '');

  try {
    const body = await request.json();
    const parsed = writeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: `Invalid request body: ${parsed.error.message}` },
        { status: 400 }
      );
    }

    await writeCustomConfig(basename, parsed.data.patch);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Failed to write config: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}
