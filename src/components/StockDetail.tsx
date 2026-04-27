'use client';

import { useState } from 'react';
import { useTrading } from '@/context/TradingContext';
import { Stock } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import TradeDialog from './TradeDialog';

interface StockDetailProps {
  stock: Stock;
  onClose: () => void;
}

export default function StockDetail({ stock, onClose }: StockDetailProps) {
  const { state } = useTrading();
  const position = state.positions.find(p => p.code === stock.code);
  const [showTrade, setShowTrade] = useState(false);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  
  const history = state.stockHistories[stock.code] || [];
  const chartData = history.map(item => ({
    date: item.date.slice(5),
    open: item.open,
    high: item.high,
    low: item.low,
    close: item.close,
  }));
  
  const isUp = stock.change >= 0;
  
  const handleTrade = (type: 'buy' | 'sell') => {
    setTradeType(type);
    setShowTrade(true);
  };
  
  return (
    <>
      <Card className="fixed inset-4 z-50 bg-background shadow-2xl overflow-auto">
        <CardHeader className="sticky top-0 bg-background border-b z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <span className="font-mono">{stock.code}</span>
                  <span>{stock.name}</span>
                </CardTitle>
                <div className="flex items-center gap-4 mt-2">
                  <div className={`text-2xl font-bold ${isUp ? 'text-red-500' : 'text-green-500'}`}>
                    ¥{stock.currentPrice.toFixed(2)}
                  </div>
                  <Badge variant={isUp ? 'destructive' : 'default'} className={isUp ? 'bg-red-500' : 'bg-green-500'}>
                    {isUp ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                    {isUp ? '+' : ''}{stock.change.toFixed(2)} ({isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%)
                  </Badge>
                </div>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="p-6 space-y-6">
          {/* 基本信息 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="text-xs text-muted-foreground">今开</div>
              <div className="font-medium">¥{stock.currentPrice.toFixed(2)}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="text-xs text-muted-foreground">昨收</div>
              <div className="font-medium">¥{stock.prevClose.toFixed(2)}</div>
            </div>
            <div className="p-3 bg-red-50 rounded-lg">
              <div className="text-xs text-red-600">最高</div>
              <div className="font-medium text-red-600">¥{stock.high.toFixed(2)}</div>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <div className="text-xs text-green-600">最低</div>
              <div className="font-medium text-green-600">¥{stock.low.toFixed(2)}</div>
            </div>
          </div>
          
          {/* 详细信息 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">行业:</span>
              <span className="ml-2">{stock.industry}</span>
            </div>
            <div>
              <span className="text-muted-foreground">市盈率:</span>
              <span className="ml-2">{stock.pe}</span>
            </div>
            <div>
              <span className="text-muted-foreground">成交量:</span>
              <span className="ml-2">{(stock.volume / 10000).toFixed(2)}万</span>
            </div>
            <div>
              <span className="text-muted-foreground">成交额:</span>
              <span className="ml-2">¥{(stock.amount / 100000000).toFixed(2)}亿</span>
            </div>
          </div>
          
          {/* K线图 */}
          <div className="space-y-2">
            <h3 className="font-medium">价格走势</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} />
                  <Tooltip 
                    formatter={(value: number) => `¥${value.toFixed(2)}`}
                    labelStyle={{ color: '#888' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="close" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          {/* 持仓信息 */}
          {position && (
            <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
              <h3 className="font-medium text-orange-700 mb-3">我的持仓</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-orange-600">持有数量:</span>
                  <span className="ml-2 font-medium">{position.shares}手</span>
                </div>
                <div>
                  <span className="text-orange-600">成本价:</span>
                  <span className="ml-2 font-medium">¥{position.avgCost.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-orange-600">盈亏:</span>
                  <span className={`ml-2 font-medium ${position.profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {position.profitLoss >= 0 ? '+' : ''}¥{position.profitLoss.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-orange-600">盈亏率:</span>
                  <span className={`ml-2 font-medium ${position.profitLossPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {position.profitLossPercent >= 0 ? '+' : ''}{position.profitLossPercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          )}
          
          {/* 交易按钮 */}
          <div className="flex gap-4">
            <Button
              className="flex-1 bg-green-500 hover:bg-green-600"
              onClick={() => handleTrade('buy')}
            >
              <TrendingUp className="h-4 w-4 mr-2" />
              买入 {stock.name}
            </Button>
            <Button
              className="flex-1 bg-red-500 hover:bg-red-600"
              onClick={() => handleTrade('sell')}
              disabled={!position}
            >
              <TrendingDown className="h-4 w-4 mr-2" />
              卖出 {stock.name}
            </Button>
          </div>
          
          {position && (
            <div className="text-center text-sm text-muted-foreground">
              当前持有 {position.shares} 手，可直接卖出
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* 交易对话框 */}
      {showTrade && (
        <TradeDialog
          stock={stock}
          type={tradeType}
          position={position}
          availableFunds={state.account.availableFunds}
          onClose={() => setShowTrade(false)}
        />
      )}
    </>
  );
}
