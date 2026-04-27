'use client';

import { useState } from 'react';
import { useTrading } from '@/context/TradingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Stock } from '@/types';
import { Search, TrendingUp, Building2, ShoppingCart } from 'lucide-react';
import TradeDialog from './TradeDialog';

export default function StockList() {
  const { state } = useTrading();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  
  const filteredStocks = state.stocks.filter(
    stock =>
      stock.code.includes(searchTerm) ||
      stock.name.includes(searchTerm) ||
      stock.industry.includes(searchTerm)
  );
  
  const handleTrade = (stock: Stock, type: 'buy' | 'sell') => {
    setSelectedStock(stock);
    setTradeType(type);
  };
  
  return (
    <>
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              股票行情
            </span>
            <Badge variant="outline" className="font-normal">
              {state.simTime.currentDate}
            </Badge>
          </CardTitle>
          <div className="relative mt-2">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="搜索股票代码、名称或行业..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/* 表头 */}
            <div className="grid grid-cols-6 gap-2 text-xs font-medium text-muted-foreground pb-2 border-b">
              <div>股票代码</div>
              <div>股票名称</div>
              <div className="text-right">现价</div>
              <div className="text-right">涨跌幅</div>
              <div className="text-right">最高/最低</div>
              <div className="text-center">操作</div>
            </div>
            
            {/* 股票列表 */}
            {filteredStocks.map((stock) => {
              const isUp = stock.change >= 0;
              const position = state.positions.find(p => p.code === stock.code);
              
              return (
                <div
                  key={stock.code}
                  className="grid grid-cols-6 gap-2 items-center py-2 px-1 rounded hover:bg-muted/50 transition-colors"
                >
                  <div className="font-mono text-sm">{stock.code}</div>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-medium truncate">{stock.name}</span>
                    {position && (
                      <Badge variant="secondary" className="text-xs h-5">
                        持有{position.shares}手
                      </Badge>
                    )}
                  </div>
                  <div className={`text-right font-medium ${isUp ? 'text-red-500' : 'text-green-500'}`}>
                    {stock.currentPrice.toFixed(2)}
                  </div>
                  <div className="text-right">
                    <Badge variant={isUp ? 'destructive' : 'default'} className={isUp ? 'bg-red-500' : 'bg-green-500'}>
                      {isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%
                    </Badge>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <span className="text-red-500">{stock.high.toFixed(2)}</span>
                    <span className="mx-1">/</span>
                    <span className="text-green-500">{stock.low.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-center gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs bg-green-500/10 text-green-600 border-green-500/30 hover:bg-green-500/20"
                      onClick={() => handleTrade(stock, 'buy')}
                    >
                      <ShoppingCart className="h-3 w-3 mr-1" />
                      买
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs bg-red-500/10 text-red-600 border-red-500/30 hover:bg-red-500/20"
                      onClick={() => handleTrade(stock, 'sell')}
                      disabled={!position}
                    >
                      卖
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
          
          {filteredStocks.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>未找到匹配的股票</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* 交易对话框 */}
      {selectedStock && (
        <TradeDialog
          stock={selectedStock}
          type={tradeType}
          position={state.positions.find(p => p.code === selectedStock.code)}
          availableFunds={state.account.availableFunds}
          onClose={() => setSelectedStock(null)}
        />
      )}
    </>
  );
}
