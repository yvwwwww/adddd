# 模拟股票交易系统

## 项目概述

这是一个基于 Next.js 16 的模拟股票交易网页应用，模拟 2026年5月1日至6月29日的股票交易场景。

### 版本技术栈

- **Framework**: Next.js 16 (App Router)
- **Core**: React 19
- **Language**: TypeScript 5
- **UI 组件**: shadcn/ui (基于 Radix UI)
- **Styling**: Tailwind CSS 4
- **图表**: recharts

## 目录结构

```
├── public/                 # 静态资源
├── scripts/                # 构建与启动脚本
│   ├── build.sh            # 构建脚本
│   ├── dev.sh              # 开发环境启动脚本
│   ├── prepare.sh          # 预处理脚本
│   └── start.sh            # 生产环境启动脚本
├── src/
│   ├── app/                # 页面路由与布局
│   ├── components/         # 业务组件
│   │   ├── AccountOverview.tsx    # 账户概览组件
│   │   ├── PositionList.tsx        # 持仓列表组件
│   │   ├── ProfitChart.tsx         # 收益图表组件
│   │   ├── StockDetail.tsx          # 股票详情组件
│   │   ├── StockList.tsx            # 股票行情列表组件
│   │   ├── TimeControl.tsx          # 时间控制组件
│   │   ├── TradeDialog.tsx          # 交易对话框组件
│   │   └── TradeHistory.tsx         # 交易记录组件
│   ├── components/ui/      # Shadcn UI 组件库
│   ├── context/             # React Context
│   │   └── TradingContext.tsx       # 交易状态管理
│   ├── data/                # 数据层
│   │   └── stocks.ts                # 股票数据生成
│   ├── hooks/              # 自定义 Hooks
│   ├── lib/                # 工具库
│   │   └── utils.ts        # 通用工具函数 (cn)
│   └── types/              # TypeScript 类型定义
│       └── index.ts                # 类型定义
├── next.config.ts          # Next.js 配置
├── package.json            # 项目依赖管理
└── tsconfig.json           # TypeScript 配置
```

## 核心功能

### 1. 账户管理
- 初始资金：500,000元
- 实时显示：总资产、可用资金、持仓市值
- 盈亏统计：已实现盈亏、浮动盈亏、总盈亏

### 2. 股票行情
- 14只模拟股票（涵盖银行、房地产、白酒、保险、医药等多个行业）
- 实时价格、涨跌幅、最高/最低价
- 搜索过滤功能

### 3. 交易功能
- 买入/卖出操作
- 手续费计算（万三佣金，最低5元）
- 印花税计算（卖出时千一）

### 4. 持仓管理
- 持仓列表展示
- 浮动盈亏实时计算
- 快捷卖出功能

### 5. 时间控制
- 日期选择：2026年5月1日 - 6月29日
- 交易日导航（跳过周末）
- 重置功能

### 6. 收益分析
- 资产曲线图
- 每日盈亏柱状图
- 持仓分布图
- 交易记录导出（CSV）

## 数据模型

### 股票 (Stock)
```typescript
interface Stock {
  code: string;           // 股票代码
  name: string;           // 股票名称
  currentPrice: number;   // 当前价格
  prevClose: number;      // 昨收价
  change: number;         // 涨跌额
  changePercent: number;  // 涨跌幅%
  high: number;          // 最高价
  low: number;           // 最低价
  volume: number;         // 成交量
  amount: number;        // 成交额
  industry: string;      // 行业
  pe: number;            // 市盈率
}
```

### 持仓 (Position)
```typescript
interface Position {
  code: string;
  name: string;
  shares: number;           // 持股数量（手）
  avgCost: number;          // 买入均价
  currentPrice: number;      // 当前价格
  marketValue: number;       // 市值
  profitLoss: number;        // 浮动盈亏
  profitLossPercent: number; // 盈亏比例%
}
```

### 交易记录 (TradeRecord)
```typescript
interface TradeRecord {
  id: string;
  date: string;
  code: string;
  name: string;
  type: 'buy' | 'sell';
  shares: number;
  price: number;
  amount: number;
  commission: number;       // 手续费
  tax: number;              // 印花税
  profitLoss: number;       // 盈亏
}
```

## 状态管理

使用 React Context + useReducer 管理全局状态：

```typescript
// TradingContext 提供以下方法
- buyStock(code, shares, price)  // 买入
- sellStock(code, shares, price) // 卖出
- nextDay()      // 下一交易日
- prevDay()      // 上一交易日
- setDate(date)  // 设置日期
- setSpeed(speed) // 设置模拟速度
- togglePause()  // 暂停/继续
- resetSimulation() // 重置模拟
```

## 开发规范

- 配置的路径不要写死绝对路径，必须使用 path.resolve(__dirname, ...)、import.meta.dirname 或 process.cwd() 动态拼接。

### Hydration 问题防范

1. 严禁在 JSX 渲染逻辑中直接使用 typeof window、Date.now()、Math.random() 等动态数据。**必须使用 'use client' 并配合 useEffect + useState 确保动态内容仅在客户端挂载后渲染**；同时严禁非法 HTML 嵌套（如 <p> 嵌套 <div>）。
2. **禁止使用 head 标签**，优先使用 metadata，详见文档：https://nextjs.org/docs/app/api-reference/functions/generate-metadata
   1. 三方 CSS、字体等资源可在 `globals.css` 中顶部通过 `@import` 引入或使用 next/font
   2. preload, preconnect, dns-prefetch 通过 ReactDOM 的 preload、preconnect、dns-prefetch 方法引入
   3. json-ld 可阅读 https://nextjs.org/docs/app/guides/json-ld

## UI 设计与组件规范 (UI & Styling Standards)

- 模板默认预装核心组件库 `shadcn/ui`，位于`src/components/ui/`目录下
- Next.js 项目**必须默认**采用 shadcn/ui 组件、风格和规范，**除非用户指定用其他的组件和规范。**
