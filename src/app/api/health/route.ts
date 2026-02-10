import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import { getRimeConfigDir, getConfigPath } from '@/lib/rime/paths';
import { parseYaml } from '@/lib/yaml/parser';
import type { ApiResponse, HealthResponse } from '@/types/api';

export async function GET(): Promise<NextResponse<ApiResponse<HealthResponse>>> {
  const configDir = getRimeConfigDir();

  let configDirExists = false;
  try {
    await fs.access(configDir);
    configDirExists = true;
  } catch {
    // Dir doesn't exist
  }

  let installation;
  try {
    const content = await fs.readFile(getConfigPath('installation.yaml'), 'utf-8');
    const parsed = parseYaml(content);
    installation = {
      distributionName: (parsed.distribution_name as string) || '',
      distributionVersion: (parsed.distribution_version as string) || '',
      rimeVersion: (parsed.rime_version as string) || '',
      installTime: (parsed.install_time as string) || '',
    };
  } catch {
    // installation.yaml not found
  }

  return NextResponse.json({
    success: true,
    data: {
      platform: process.platform,
      configDir,
      configDirExists,
      installation,
    },
  });
}
