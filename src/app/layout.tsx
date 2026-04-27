import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '模拟股票交易系统',
    template: '%s | 模拟股票交易',
  },
  description:
    '2026年5月1日至6月29日模拟股票交易系统，50万初始资金，支持买入卖出、持仓管理、收益计算和交易记录导出',
  keywords: [
    '模拟股票交易',
    '股票模拟器',
    '炒股模拟',
    '证券交易模拟',
    '投资学习',
    'K线图',
    '股票行情',
    '持仓管理',
    '收益计算',
  ],
  authors: [{ name: 'Stock Simulator Team' }],
  generator: 'Coze Coding',
  openGraph: {
    title: '模拟股票交易系统',
    description: '2026年5月1日至6月29日模拟股票交易，50万初始资金',
    url: process.env.COZE_PROJECT_DOMAIN_DEFAULT || 'http://localhost:5000',
    siteName: '模拟股票交易',
    locale: 'zh_CN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.COZE_PROJECT_ENV === 'DEV';

  return (
    <html lang="zh-CN">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
      </body>
    </html>
  );
}
