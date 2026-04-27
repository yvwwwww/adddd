'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { 
  Account, 
  Position, 
  TradeRecord, 
  AssetHistory, 
  SimTime, 
  Stock,
  StockHistory
} from '@/types';
import { generateStocksSnapshot, getTradingDays, stocksInfo, generateStockHistory } from '@/data/stocks';

// 手续费率
const COMMISSION_RATE = 0.0003; // 万三
const MIN_COMMISSION = 5; // 最低手续费5元
const STAMP_TAX_RATE = 0.001; // 印花税千一（仅卖出）

// 初始账户状态
const initialAccount: Account = {
  initialCapital: 500000,
  availableFunds: 500000,
  marketValue: 0,
  totalAssets: 500000,
  totalProfitLoss: 0,
  totalProfitLossPercent: 0,
  realizedProfitLoss: 0,
  unrealizedProfitLoss: 0,
};

// 初始模拟时间
const initialSimTime: SimTime = {
  currentDate: '2026-05-01',
  currentTime: '09:30',
  isTradingDay: true,
  isTradingTime: true,
  speed: 1,
  isPaused: false,
};

// 状态类型
interface TradingState {
  account: Account;
  positions: Position[];
  tradeRecords: TradeRecord[];
  assetHistory: AssetHistory[];
  simTime: SimTime;
  stocks: Stock[];
  stockHistories: Record<string, StockHistory[]>;
  tradingDays: string[];
  currentDayIndex: number;
}

// 动作类型
type TradingAction =
  | { type: 'SET_DATE'; date: string }
  | { type: 'SET_TIME'; time: string }
  | { type: 'SET_SPEED'; speed: number }
  | { type: 'TOGGLE_PAUSE' }
  | { type: 'NEXT_DAY' }
  | { type: 'PREV_DAY' }
  | { type: 'BUY_STOCK'; code: string; shares: number; price: number }
  | { type: 'SELL_STOCK'; code: string; shares: number; price: number }
  | { type: 'UPDATE_STOCKS' }
  | { type: 'UPDATE_POSITIONS' }
  | { type: 'RESET_SIMULATION' };

// 计算手续费
function calculateCommission(amount: number): number {
  const commission = amount * COMMISSION_RATE;
  return Math.max(MIN_COMMISSION, commission);
}

// 计算印花税
function calculateTax(amount: number): number {
  return amount * STAMP_TAX_RATE;
}

// 计算持仓盈亏
function calculatePositionPL(
  position: Position,
  currentPrice: number
): { marketValue: number; profitLoss: number; profitLossPercent: number } {
  const marketValue = position.shares * currentPrice;
  const cost = position.shares * position.avgCost;
  const profitLoss = marketValue - cost;
  const profitLossPercent = (profitLoss / cost) * 100;
  
  return {
    marketValue: Number(marketValue.toFixed(2)),
    profitLoss: Number(profitLoss.toFixed(2)),
    profitLossPercent: Number(profitLossPercent.toFixed(2)),
  };
}

// 更新账户统计
function updateAccountStats(state: TradingState): Account {
  const marketValue = state.positions.reduce((sum, pos) => sum + pos.marketValue, 0);
  const unrealizedPL = state.positions.reduce((sum, pos) => sum + pos.profitLoss, 0);
  const realizedPL = state.tradeRecords
    .filter(t => t.type === 'sell')
    .reduce((sum, t) => sum + t.profitLoss, 0);
  const totalAssets = state.account.availableFunds + marketValue;
  const totalProfitLoss = totalAssets - state.account.initialCapital;
  const totalProfitLossPercent = (totalProfitLoss / state.account.initialCapital) * 100;
  
  return {
    ...state.account,
    availableFunds: Number(state.account.availableFunds.toFixed(2)),
    marketValue: Number(marketValue.toFixed(2)),
    totalAssets: Number(totalAssets.toFixed(2)),
    totalProfitLoss: Number(totalProfitLoss.toFixed(2)),
    totalProfitLossPercent: Number(totalProfitLossPercent.toFixed(2)),
    realizedProfitLoss: Number(realizedPL.toFixed(2)),
    unrealizedProfitLoss: Number(unrealizedPL.toFixed(2)),
  };
}

// Reducer
function tradingReducer(state: TradingState, action: TradingAction): TradingState {
  switch (action.type) {
    case 'SET_DATE': {
      const newStocks = generateStocksSnapshot(action.date);
      const updatedPositions = state.positions.map(pos => {
        const stock = newStocks.find(s => s.code === pos.code);
        if (stock) {
          const pl = calculatePositionPL(pos, stock.currentPrice);
          return { ...pos, currentPrice: stock.currentPrice, ...pl };
        }
        return pos;
      });
      
      const newState = {
        ...state,
        simTime: { ...state.simTime, currentDate: action.date },
        stocks: newStocks,
        positions: updatedPositions,
      };
      return { ...newState, account: updateAccountStats(newState) };
    }
    
    case 'SET_TIME':
      return {
        ...state,
        simTime: { ...state.simTime, currentTime: action.time },
      };
    
    case 'SET_SPEED':
      return {
        ...state,
        simTime: { ...state.simTime, speed: action.speed },
      };
    
    case 'TOGGLE_PAUSE':
      return {
        ...state,
        simTime: { ...state.simTime, isPaused: !state.simTime.isPaused },
      };
    
    case 'NEXT_DAY': {
      const nextIndex = Math.min(state.currentDayIndex + 1, state.tradingDays.length - 1);
      const nextDate = state.tradingDays[nextIndex];
      const newStocks = generateStocksSnapshot(nextDate);
      
      // 记录当日资产快照
      const updatedPositions = state.positions.map(pos => {
        const stock = newStocks.find(s => s.code === pos.code);
        if (stock) {
          const pl = calculatePositionPL(pos, stock.currentPrice);
          return { ...pos, currentPrice: stock.currentPrice, ...pl };
        }
        return pos;
      });
      
      const marketValue = updatedPositions.reduce((sum, pos) => sum + pos.marketValue, 0);
      const dailyProfitLoss = marketValue + state.account.availableFunds - 
        (state.account.marketValue + state.account.availableFunds);
      
      const newAssetHistory: AssetHistory = {
        date: nextDate,
        totalAssets: state.account.availableFunds + marketValue,
        availableFunds: state.account.availableFunds,
        marketValue,
        profitLoss: dailyProfitLoss,
      };
      
      const newState = {
        ...state,
        currentDayIndex: nextIndex,
        simTime: { ...state.simTime, currentDate: nextDate, currentTime: '09:30' },
        stocks: newStocks,
        positions: updatedPositions,
        assetHistory: [...state.assetHistory, newAssetHistory],
      };
      return { ...newState, account: updateAccountStats(newState) };
    }
    
    case 'PREV_DAY': {
      const prevIndex = Math.max(state.currentDayIndex - 1, 0);
      const prevDate = state.tradingDays[prevIndex];
      const newStocks = generateStocksSnapshot(prevDate);
      
      const updatedPositions = state.positions.map(pos => {
        const stock = newStocks.find(s => s.code === pos.code);
        if (stock) {
          const pl = calculatePositionPL(pos, stock.currentPrice);
          return { ...pos, currentPrice: stock.currentPrice, ...pl };
        }
        return pos;
      });
      
      const newState = {
        ...state,
        currentDayIndex: prevIndex,
        simTime: { ...state.simTime, currentDate: prevDate, currentTime: '09:30' },
        stocks: newStocks,
        positions: updatedPositions,
      };
      return { ...newState, account: updateAccountStats(newState) };
    }
    
    case 'BUY_STOCK': {
      const { code, shares, price } = action;
      const stockInfo = stocksInfo.find(s => s.code === code);
      if (!stockInfo) return state;
      
      const amount = shares * price;
      const commission = calculateCommission(amount);
      const totalCost = amount + commission;
      
      // 检查资金是否足够
      if (totalCost > state.account.availableFunds) {
        alert('资金不足！');
        return state;
      }
      
      const existingPosition = state.positions.find(p => p.code === code);
      let newPositions: Position[];
      
      if (existingPosition) {
        // 追加买入
        const totalShares = existingPosition.shares + shares;
        const totalCostBasis = existingPosition.shares * existingPosition.avgCost + amount;
        const newAvgCost = totalCostBasis / totalShares;
        
        newPositions = state.positions.map(p =>
          p.code === code
            ? { ...p, shares: totalShares, avgCost: Number(newAvgCost.toFixed(2)) }
            : p
        );
      } else {
        // 新建持仓
        const newPosition: Position = {
          code,
          name: stockInfo.name,
          shares,
          avgCost: price,
          currentPrice: price,
          marketValue: amount,
          profitLoss: 0,
          profitLossPercent: 0,
        };
        newPositions = [...state.positions, newPosition];
      }
      
      // 更新持仓的当前价格和盈亏
      const currentStock = state.stocks.find(s => s.code === code);
      const currentPrice = currentStock?.currentPrice || price;
      
      newPositions = newPositions.map(pos => {
        if (pos.code === code) {
          const pl = calculatePositionPL(pos, currentPrice);
          return { ...pos, currentPrice, ...pl };
        }
        return pos;
      });
      
      // 添加交易记录
      const tradeRecord: TradeRecord = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        date: `${state.simTime.currentDate} ${state.simTime.currentTime}`,
        code,
        name: stockInfo.name,
        type: 'buy',
        shares,
        price,
        amount,
        commission: Number(commission.toFixed(2)),
        tax: 0,
        profitLoss: 0,
      };
      
      const newState = {
        ...state,
        account: {
          ...state.account,
          availableFunds: state.account.availableFunds - totalCost,
        },
        positions: newPositions,
        tradeRecords: [...state.tradeRecords, tradeRecord],
      };
      
      return { ...newState, account: updateAccountStats(newState) };
    }
    
    case 'SELL_STOCK': {
      const { code, shares, price } = action;
      const stockInfo = stocksInfo.find(s => s.code === code);
      if (!stockInfo) return state;
      
      const existingPosition = state.positions.find(p => p.code === code);
      if (!existingPosition || existingPosition.shares < shares) {
        alert('持仓不足！');
        return state;
      }
      
      const amount = shares * price;
      const commission = calculateCommission(amount);
      const tax = calculateTax(amount);
      const totalProceeds = amount - commission - tax;
      
      // 计算盈亏
      const costBasis = shares * existingPosition.avgCost;
      const profitLoss = totalProceeds - costBasis;
      
      let newPositions: Position[];
      
      if (existingPosition.shares === shares) {
        // 全部卖出
        newPositions = state.positions.filter(p => p.code !== code);
      } else {
        // 部分卖出
        newPositions = state.positions.map(p =>
          p.code === code
            ? { ...p, shares: p.shares - shares }
            : p
        );
      }
      
      // 更新剩余持仓的价格和盈亏
      const currentStock = state.stocks.find(s => s.code === code);
      const currentPrice = currentStock?.currentPrice || price;
      
      newPositions = newPositions.map(pos => {
        if (pos.code === code) {
          const pl = calculatePositionPL(pos, currentPrice);
          return { ...pos, currentPrice, ...pl };
        }
        return pos;
      });
      
      // 添加交易记录
      const tradeRecord: TradeRecord = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        date: `${state.simTime.currentDate} ${state.simTime.currentTime}`,
        code,
        name: stockInfo.name,
        type: 'sell',
        shares,
        price,
        amount,
        commission: Number(commission.toFixed(2)),
        tax: Number(tax.toFixed(2)),
        profitLoss: Number(profitLoss.toFixed(2)),
      };
      
      const newState = {
        ...state,
        account: {
          ...state.account,
          availableFunds: state.account.availableFunds + totalProceeds,
        },
        positions: newPositions,
        tradeRecords: [...state.tradeRecords, tradeRecord],
      };
      
      return { ...newState, account: updateAccountStats(newState) };
    }
    
    case 'UPDATE_STOCKS': {
      const newStocks = generateStocksSnapshot(state.simTime.currentDate);
      return { ...state, stocks: newStocks };
    }
    
    case 'UPDATE_POSITIONS': {
      const updatedPositions = state.positions.map(pos => {
        const stock = state.stocks.find(s => s.code === pos.code);
        if (stock) {
          const pl = calculatePositionPL(pos, stock.currentPrice);
          return { ...pos, currentPrice: stock.currentPrice, ...pl };
        }
        return pos;
      });
      
      const newState = { ...state, positions: updatedPositions };
      return { ...newState, account: updateAccountStats(newState) };
    }
    
    case 'RESET_SIMULATION': {
      const initialStocks = generateStocksSnapshot('2026-05-01');
      return {
        account: initialAccount,
        positions: [],
        tradeRecords: [],
        assetHistory: [{
          date: '2026-05-01',
          totalAssets: 500000,
          availableFunds: 500000,
          marketValue: 0,
          profitLoss: 0,
        }],
        simTime: initialSimTime,
        stocks: initialStocks,
        stockHistories: {},
        tradingDays: getTradingDays(),
        currentDayIndex: 0,
      };
    }
    
    default:
      return state;
  }
}

// 获取初始状态
function getInitialState(): TradingState {
  const tradingDays = getTradingDays();
  const initialStocks = generateStocksSnapshot('2026-05-01');
  
  // 生成所有股票的历史数据
  const stockHistories: Record<string, StockHistory[]> = {};
  stocksInfo.forEach(stock => {
    stockHistories[stock.code] = generateStockHistory(stock.code, stock.prevClose);
  });
  
  return {
    account: initialAccount,
    positions: [],
    tradeRecords: [],
    assetHistory: [{
      date: '2026-05-01',
      totalAssets: 500000,
      availableFunds: 500000,
      marketValue: 0,
      profitLoss: 0,
    }],
    simTime: initialSimTime,
    stocks: initialStocks,
    stockHistories,
    tradingDays,
    currentDayIndex: 0,
  };
}

// Context
interface TradingContextType {
  state: TradingState;
  dispatch: React.Dispatch<TradingAction>;
  buyStock: (code: string, shares: number, price: number) => void;
  sellStock: (code: string, shares: number, price: number) => void;
  setDate: (date: string) => void;
  nextDay: () => void;
  prevDay: () => void;
  setSpeed: (speed: number) => void;
  togglePause: () => void;
  resetSimulation: () => void;
}

const TradingContext = createContext<TradingContextType | undefined>(undefined);

// Provider
export function TradingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(tradingReducer, undefined, getInitialState);
  
  const buyStock = (code: string, shares: number, price: number) => {
    dispatch({ type: 'BUY_STOCK', code, shares, price });
  };
  
  const sellStock = (code: string, shares: number, price: number) => {
    dispatch({ type: 'SELL_STOCK', code, shares, price });
  };
  
  const setDate = (date: string) => {
    dispatch({ type: 'SET_DATE', date });
  };
  
  const nextDay = () => {
    dispatch({ type: 'NEXT_DAY' });
  };
  
  const prevDay = () => {
    dispatch({ type: 'PREV_DAY' });
  };
  
  const setSpeed = (speed: number) => {
    dispatch({ type: 'SET_SPEED', speed });
  };
  
  const togglePause = () => {
    dispatch({ type: 'TOGGLE_PAUSE' });
  };
  
  const resetSimulation = () => {
    dispatch({ type: 'RESET_SIMULATION' });
  };
  
  return (
    <TradingContext.Provider
      value={{
        state,
        dispatch,
        buyStock,
        sellStock,
        setDate,
        nextDay,
        prevDay,
        setSpeed,
        togglePause,
        resetSimulation,
      }}
    >
      {children}
    </TradingContext.Provider>
  );
}

// Hook
export function useTrading() {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return context;
}
