import { NextResponse } from 'next/server';
import { triggerDeploy } from '@/lib/rime/deploy';
import type { ApiResponse, DeployResponse } from '@/types/api';

export async function POST(): Promise<NextResponse<ApiResponse<DeployResponse>>> {
  const result = await triggerDeploy();
  return NextResponse.json({
    success: result.success,
    data: result,
  });
}
