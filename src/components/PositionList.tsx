'use client';

import { useTrading } from '@/context/TradingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Position } from '@/types';
import { Briefcase, TrendingUp, TrendingDown, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import TradeDialog from './TradeDialog';

export default function PositionList() {
  const { state } = useTrading();
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  
  const handleSell = (position: Position) => {
    const stock = state.stocks.find(s => s.code === position.code);
    if (stock) {
      setSelectedPosition(position);
    }
  };
  
  const stock = selectedPosition 
    ? state.stocks.find(s => s.code === selectedPosition.code) 
    : null;
  
  return (
    <>
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              我的持仓
            </span>
            <Badge variant="outline">
              {state.positions.length} 只
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {state.positions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Briefcase className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>暂无持仓</p>
              <p className="text-sm">快去行情列表选购股票吧</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>股票</TableHead>
                  <TableHead className="text-right">持仓</TableHead>
                  <TableHead className="text-right">成本价</TableHead>
                  <TableHead className="text-right">现价</TableHead>
                  <TableHead className="text-right">市值</TableHead>
                  <TableHead className="text-right">盈亏</TableHead>
                  <TableHead className="text-center">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.positions.map((position) => {
                  const stock = state.stocks.find(s => s.code === position.code);
                  const currentPrice = stock?.currentPrice || position.currentPrice;
                  const marketValue = position.shares * currentPrice;
                  const cost = position.shares * position.avgCost;
                  const profitLoss = marketValue - cost;
                  const profitLossPercent = (profitLoss / cost) * 100;
                  const isProfit = profitLoss >= 0;
                  
                  return (
                    <TableRow key={position.code}>
                      <TableCell>
                        <div className="font-medium">{position.name}</div>
                        <div className="text-xs text-muted-foreground font-mono">{position.code}</div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div>{position.shares}</div>
                        <div className="text-xs text-muted-foreground">
                          ¥{(position.shares * position.avgCost).toFixed(2)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ¥{position.avgCost.toFixed(2)}
                      </TableCell>
                      <TableCell className={`text-right font-mono ${stock ? (stock.change >= 0 ? 'text-red-500' : 'text-green-500') : ''}`}>
                        ¥{currentPrice.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right font-mono">
                        ¥{marketValue.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className={`flex items-center justify-end gap-1 ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
                          {isProfit ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                          <span className="font-medium">
                            {isProfit ? '+' : ''}{profitLoss.toFixed(2)}
                          </span>
                        </div>
                        <div className={`text-xs ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
                          {isProfit ? '+' : ''}{profitLossPercent.toFixed(2)}%
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 text-xs bg-red-500/10 text-red-600 border-red-500/30 hover:bg-red-500/20"
                          onClick={() => handleSell(position)}
                        >
                          <ShoppingCart className="h-3 w-3 mr-1" />
                          卖出
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
          
          {/* 持仓汇总 */}
          {state.positions.length > 0 && (
            <div className="mt-4 p-4 bg-slate-50 rounded-lg">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">持仓总市值:</span>
                  <div className="font-medium">¥{state.account.marketValue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">浮动盈亏:</span>
                  <div className={`font-medium ${state.account.unrealizedProfitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {state.account.unrealizedProfitLoss >= 0 ? '+' : ''}¥{state.account.unrealizedProfitLoss.toFixed(2)}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">持仓数量:</span>
                  <div className="font-medium">
                    {state.positions.reduce((sum, p) => sum + p.shares, 0)} 手
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">持仓市值占比:</span>
                  <div className="font-medium">
                    {((state.account.marketValue / state.account.totalAssets) * 100).toFixed(2)}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* 卖出对话框 */}
      {selectedPosition && stock && (
        <TradeDialog
          stock={stock}
          type="sell"
          position={selectedPosition}
          availableFunds={state.account.availableFunds}
          onClose={() => setSelectedPosition(null)}
        />
      )}
    </>
  );
}
