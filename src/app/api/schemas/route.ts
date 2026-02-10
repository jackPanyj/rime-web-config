import { NextResponse } from 'next/server';
import { discoverSchemas } from '@/lib/rime/schemas';
import type { ApiResponse, SchemaListResponse } from '@/types/api';

export async function GET(): Promise<NextResponse<ApiResponse<SchemaListResponse>>> {
  try {
    const schemas = await discoverSchemas();
    return NextResponse.json({
      success: true,
      data: { schemas },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: `Failed to discover schemas: ${error instanceof Error ? error.message : String(error)}` },
      { status: 500 }
    );
  }
}
