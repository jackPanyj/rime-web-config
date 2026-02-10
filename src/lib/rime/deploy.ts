import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Trigger Rime deploy (re-read config files).
 * Platform-specific implementation.
 */
export async function triggerDeploy(): Promise<{ success: boolean; message: string }> {
  const platform = process.platform;

  try {
    switch (platform) {
      case 'darwin': {
        // macOS: Tell Squirrel to reload
        await execAsync(
          '/Library/Input\\ Methods/Squirrel.app/Contents/MacOS/Squirrel --reload'
        );
        return { success: true, message: '已通知鼠须管重新部署' };
      }
      case 'linux': {
        // Linux: Use fcitx5 or ibus rime deploy
        try {
          await execAsync('fcitx5-remote -r');
          return { success: true, message: 'Fcitx5 Rime 已重新部署' };
        } catch {
          await execAsync('ibus write-cache');
          return { success: true, message: 'IBus Rime 已重新部署' };
        }
      }
      case 'win32': {
        // Windows: Weasel deploy
        const weaselPath = 'C:\\Program Files (x86)\\Rime\\weasel-0.15.0\\WeaselDeployer.exe';
        await execAsync(`"${weaselPath}" /deploy`);
        return { success: true, message: '小狼毫已重新部署' };
      }
      default:
        return { success: false, message: `不支持的平台: ${platform}` };
    }
  } catch (error) {
    return {
      success: false,
      message: `部署失败: ${error instanceof Error ? error.message : String(error)}`,
    };
  }
}
