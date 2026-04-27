// 股票类型
export interface Stock {
  code: string; // 股票代码
  name: string; // 股票名称
  currentPrice: number; // 当前价格
  prevClose: number; // 昨收价
  change: number; // 涨跌额
  changePercent: number; // 涨跌幅%
  high: number; // 最高价
  low: number; // 最低价
  volume: number; // 成交量
  amount: number; // 成交额
  industry: string; // 行业
  pe: number; // 市盈率
}

export interface StockHistory {
  date: string; // 日期
  open: number; // 开盘价
  high: number; // 最高价
  low: number; // 最低价
  close: number; // 收盘价
  volume: number; // 成交量
}

// 持仓类型
export interface Position {
  code: string; // 股票代码
  name: string; // 股票名称
  shares: number; // 持股数量（手）
  avgCost: number; // 买入均价
  currentPrice: number; // 当前价格
  marketValue: number; // 市值
  profitLoss: number; // 浮动盈亏
  profitLossPercent: number; // 盈亏比例%
}

// 交易记录类型
export interface TradeRecord {
  id: string; // 交易ID
  date: string; // 交易日期时间
  code: string; // 股票代码
  name: string; // 股票名称
  type: 'buy' | 'sell'; // 交易类型
  shares: number; // 成交数量
  price: number; // 成交价格
  amount: number; // 成交金额
  commission: number; // 手续费
  tax: number; // 印花税（仅卖出）
  profitLoss: number; // 盈亏（仅卖出）
}

// 账户类型
export interface Account {
  initialCapital: number; // 初始资金
  availableFunds: number; // 可用资金
  marketValue: number; // 持仓市值
  totalAssets: number; // 总资产
  totalProfitLoss: number; // 总盈亏
  totalProfitLossPercent: number; // 总盈亏比例
  realizedProfitLoss: number; // 已实现盈亏
  unrealizedProfitLoss: number; // 浮动盈亏
}

// 资产历史记录
export interface AssetHistory {
  date: string; // 日期
  totalAssets: number; // 总资产
  availableFunds: number; // 可用资金
  marketValue: number; // 持仓市值
  profitLoss: number; // 当日盈亏
}

// 模拟时间状态
export interface SimTime {
  currentDate: string; // 当前模拟日期
  currentTime: string; // 当前模拟时间
  isTradingDay: boolean; // 是否交易日
  isTradingTime: boolean; // 是否交易时间
  speed: number; // 速度倍数
  isPaused: boolean; // 是否暂停
}

// 每日盈亏统计
export interface DailyProfitLoss {
  date: string; // 日期
  realizedPL: number; // 已实现盈亏
  unrealizedPL: number; // 浮动盈亏
  totalPL: number; // 总盈亏
}
