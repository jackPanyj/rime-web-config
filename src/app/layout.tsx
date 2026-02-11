import type { Metadata } from 'next';
import { Orbitron, Exo_2, Fira_Code } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Sidebar } from '@/components/layout/sidebar';
import { getRimeConfigDir } from '@/lib/rime/paths';
import './globals.css';

const orbitron = Orbitron({
  variable: '--font-orbitron',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const exo2 = Exo_2({
  variable: '--font-exo2',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

const firaCode = Fira_Code({
  variable: '--font-fira-code',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'RIME // CONFIG',
  description: 'Rime 输入法配置终端',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body
        className={`${orbitron.variable} ${exo2.variable} ${firaCode.variable} antialiased`}
      >
        <TooltipProvider>
          <div className="flex h-screen scanlines">
            <Sidebar configDir={getRimeConfigDir()} />
            <main className="flex-1 min-w-0 overflow-auto cyber-grid-bg">{children}</main>
          </div>
          <Toaster />
        </TooltipProvider>
      </body>
    </html>
  );
}
