import { Stock, StockHistory } from '@/types';

// 股票基本信息
export const stocksInfo: Omit<Stock, 'currentPrice' | 'change' | 'changePercent' | 'high' | 'low' | 'volume' | 'amount'>[] = [
  { code: '000001', name: '平安银行', industry: '银行', pe: 6.5, prevClose: 12.50 },
  { code: '000002', name: '万科A', industry: '房地产', pe: 8.2, prevClose: 8.80 },
  { code: '600036', name: '招商银行', industry: '银行', pe: 7.8, prevClose: 35.20 },
  { code: '600519', name: '贵州茅台', industry: '白酒', pe: 32.5, prevClose: 1680.00 },
  { code: '000858', name: '五粮液', industry: '白酒', pe: 28.3, prevClose: 145.60 },
  { code: '601318', name: '中国平安', industry: '保险', pe: 9.2, prevClose: 48.50 },
  { code: '600887', name: '伊利股份', industry: '乳业', pe: 18.5, prevClose: 28.90 },
  { code: '000333', name: '美的集团', industry: '家电', pe: 15.8, prevClose: 62.30 },
  { code: '601888', name: '中国中免', industry: '旅游零售', pe: 35.2, prevClose: 72.40 },
  { code: '600276', name: '恒瑞医药', industry: '医药', pe: 42.8, prevClose: 48.20 },
  { code: '002594', name: '比亚迪', industry: '汽车', pe: 38.5, prevClose: 238.50 },
  { code: '600900', name: '长江电力', industry: '电力', pe: 22.3, prevClose: 28.60 },
  { code: '601166', name: '兴业银行', industry: '银行', pe: 5.8, prevClose: 18.40 },
  { code: '600030', name: '中信证券', industry: '证券', pe: 18.2, prevClose: 22.80 },
];

// 生成历史价格数据（2026年5月1日 - 6月29日）
export function generateStockHistory(code: string, basePrice: number): StockHistory[] {
  const history: StockHistory[] = [];
  const startDate = new Date('2026-05-01');
  const endDate = new Date('2026-06-29');
  
  let currentPrice = basePrice;
  const currentDate = new Date(startDate);
  
  // 设定波动范围（根据股票特性调整）
  const volatility = basePrice * 0.03; // 3%日波动
  
  while (currentDate <= endDate) {
    // 判断是否是交易日（周一到周五）
    const dayOfWeek = currentDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    if (!isWeekend) {
      // 随机生成开盘价（相对于前一天收盘价波动±1%）
      const openChange = (Math.random() - 0.5) * 0.02 * basePrice;
      const open = Math.max(0.01, currentPrice + openChange);
      
      // 随机生成日内波动
      const trend = (Math.random() - 0.48) * volatility; // 略微偏多的趋势
      const high = open + Math.random() * volatility;
      const low = open - Math.random() * volatility;
      
      // 收盘价
      const close = Math.max(0.01, Math.min(open + trend, high, open * 1.1));
      
      // 成交量（随机但符合交易量规律）
      const volume = Math.floor(Math.random() * 50000000 + 10000000);
      
      history.push({
        date: currentDate.toISOString().split('T')[0],
        open: Number(open.toFixed(2)),
        high: Number(Math.max(open, close, high).toFixed(2)),
        low: Number(Math.min(open, close, low).toFixed(2)),
        close: Number(close.toFixed(2)),
        volume,
      });
      
      currentPrice = close;
    }
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return history;
}

// 获取指定日期的股票数据
export function getStockDataForDate(code: string, date: string): StockHistory | null {
  const stockInfo = stocksInfo.find(s => s.code === code);
  if (!stockInfo) return null;
  
  const history = generateStockHistory(code, stockInfo.prevClose);
  return history.find(h => h.date === date) || null;
}

// 生成所有股票在某天的快照
export function generateStocksSnapshot(date: string): Stock[] {
  return stocksInfo.map(stock => {
    const history = generateStockHistory(stock.code, stock.prevClose);
    const dayData = history.find(h => h.date === date);
    
    if (dayData) {
      const change = dayData.close - stock.prevClose;
      const changePercent = (change / stock.prevClose) * 100;
      
      return {
        ...stock,
        currentPrice: dayData.close,
        change: Number(change.toFixed(2)),
        changePercent: Number(changePercent.toFixed(2)),
        high: dayData.high,
        low: dayData.low,
        volume: dayData.volume,
        amount: dayData.close * dayData.volume,
      };
    } else {
      // 非交易日或数据不存在，返回上一个有效数据
      const lastValidData = history[history.length - 1];
      if (lastValidData) {
        const change = lastValidData.close - stock.prevClose;
        const changePercent = (change / stock.prevClose) * 100;
        return {
          ...stock,
          currentPrice: lastValidData.close,
          change: Number(change.toFixed(2)),
          changePercent: Number(changePercent.toFixed(2)),
          high: lastValidData.high,
          low: lastValidData.low,
          volume: lastValidData.volume,
          amount: lastValidData.close * lastValidData.volume,
        };
      }
    }
    
    // 默认返回
    return {
      ...stock,
      currentPrice: stock.prevClose,
      change: 0,
      changePercent: 0,
      high: stock.prevClose,
      low: stock.prevClose,
      volume: 0,
      amount: 0,
    };
  });
}

// 交易日列表（2026年5月1日 - 6月29日）
export function getTradingDays(): string[] {
  const days: string[] = [];
  const startDate = new Date('2026-05-01');
  const endDate = new Date('2026-06-29');
  
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dayOfWeek = d.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      days.push(d.toISOString().split('T')[0]);
    }
  }
  
  return days;
}

// 检查是否为交易日
export function isTradingDay(date: string): boolean {
  const tradingDays = getTradingDays();
  return tradingDays.includes(date);
}

// 检查是否为交易时间
export function isTradingTime(time: string): boolean {
  const [hours, minutes] = time.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes;
  // 9:30 - 11:30, 13:00 - 15:00
  const morningStart = 9 * 60 + 30; // 570
  const morningEnd = 11 * 60 + 30; // 690
  const afternoonStart = 13 * 60; // 780
  const afternoonEnd = 15 * 60; // 900
  
  return (totalMinutes >= morningStart && totalMinutes <= morningEnd) ||
         (totalMinutes >= afternoonStart && totalMinutes <= afternoonEnd);
}
