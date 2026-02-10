import { homedir } from 'os';
import path from 'path';

export function getRimeConfigDir(): string {
  const envOverride = process.env.RIME_CONFIG_DIR;
  if (envOverride) return envOverride;

  const platform = process.platform;
  const home = homedir();

  switch (platform) {
    case 'darwin':
      return path.join(home, 'Library', 'Rime');
    case 'linux':
      return path.join(home, '.config', 'fcitx', 'rime');
    case 'win32':
      return path.join(process.env.APPDATA || '', 'Rime');
    default:
      return path.join(home, 'Library', 'Rime');
  }
}

export function getConfigPath(filename: string): string {
  return path.join(getRimeConfigDir(), filename);
}

export function getCustomFilename(basename: string): string {
  // default -> default.custom.yaml
  // squirrel -> squirrel.custom.yaml
  // rime_ice -> rime_ice.custom.yaml
  return `${basename}.custom.yaml`;
}

export function getBaseFilename(basename: string): string {
  if (basename === 'default' || basename === 'squirrel' || basename === 'weasel') {
    return `${basename}.yaml`;
  }
  return `${basename}.schema.yaml`;
}
