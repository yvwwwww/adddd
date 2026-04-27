'use client';

import { useState, useEffect } from 'react';
import { useTrading } from '@/context/TradingContext';
import { Stock, Position } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, TrendingUp, TrendingDown, Calculator } from 'lucide-react';

interface TradeDialogProps {
  stock: Stock;
  type: 'buy' | 'sell';
  position?: Position;
  availableFunds: number;
  onClose: () => void;
}

export default function TradeDialog({ stock, type, position, availableFunds, onClose }: TradeDialogProps) {
  const { buyStock, sellStock } = useTrading();
  const [shares, setShares] = useState(100);
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [estimatedCommission, setEstimatedCommission] = useState(0);
  const [estimatedTax, setEstimatedTax] = useState(0);
  
  // 手续费率
  const COMMISSION_RATE = 0.0003;
  const MIN_COMMISSION = 5;
  const STAMP_TAX_RATE = 0.001;
  
  useEffect(() => {
    const amount = shares * stock.currentPrice;
    const commission = Math.max(MIN_COMMISSION, amount * COMMISSION_RATE);
    const tax = type === 'sell' ? amount * STAMP_TAX_RATE : 0;
    
    setEstimatedCommission(commission);
    setEstimatedTax(tax);
    
    if (type === 'buy') {
      setEstimatedCost(amount + commission);
    } else {
      setEstimatedCost(amount - commission - tax);
    }
  }, [shares, stock.currentPrice, type]);
  
  const handleTrade = () => {
    if (type === 'buy') {
      if (estimatedCost > availableFunds) {
        alert('资金不足！');
        return;
      }
      buyStock(stock.code, shares, stock.currentPrice);
    } else {
      if (!position || position.shares < shares) {
        alert('持仓不足！');
        return;
      }
      sellStock(stock.code, shares, stock.currentPrice);
    }
    onClose();
  };
  
  const isProfit = stock.change >= 0;
  const maxBuyShares = Math.floor(availableFunds / (stock.currentPrice * (1 + COMMISSION_RATE)));
  const maxSellShares = position?.shares || 0;
  
  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {type === 'buy' ? (
              <>
                <Badge className="bg-green-500">买入</Badge>
                <span className="font-mono">{stock.code}</span>
              </>
            ) : (
              <>
                <Badge className="bg-red-500">卖出</Badge>
                <span className="font-mono">{stock.code}</span>
              </>
            )}
            <span className="text-primary">{stock.name}</span>
          </DialogTitle>
        </DialogHeader>
        
        {/* 股票信息 */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center justify-between">
              <span>当前行情</span>
              <Badge variant={isProfit ? 'destructive' : 'default'} className={isProfit ? 'bg-red-500' : 'bg-green-500'}>
                {isProfit ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                {isProfit ? '+' : ''}{stock.changePercent.toFixed(2)}%
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">现价:</span>
              <span className={`ml-2 font-medium ${isProfit ? 'text-red-500' : 'text-green-500'}`}>
                ¥{stock.currentPrice.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">昨收:</span>
              <span className="ml-2">¥{stock.prevClose.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">最高:</span>
              <span className="ml-2 text-red-500">¥{stock.high.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">最低:</span>
              <span className="ml-2 text-green-500">¥{stock.low.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>
        
        {/* 持仓信息（卖出时显示） */}
        {type === 'sell' && position && (
          <Card className="bg-orange-50 border-orange-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-orange-700">当前持仓</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-4 text-sm text-orange-800">
              <div>
                <span className="text-orange-600">持有:</span>
                <span className="ml-2 font-medium">{position.shares}手</span>
              </div>
              <div>
                <span className="text-orange-600">成本:</span>
                <span className="ml-2">¥{position.avgCost.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-orange-600">盈亏:</span>
                <span className={`ml-2 font-medium ${position.profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {position.profitLoss >= 0 ? '+' : ''}{position.profitLoss.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* 交易输入 */}
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <Label htmlFor="shares" className="w-20">交易数量</Label>
            <Input
              id="shares"
              type="number"
              min={100}
              step={100}
              value={shares}
              onChange={(e) => setShares(Math.max(100, Math.floor(Number(e.target.value) / 100) * 100))}
              className="flex-1"
            />
            <div className="text-sm text-muted-foreground">手</div>
          </div>
          
          <div className="flex gap-2">
            {[100, 500, 1000, 'max'].map((amount) => (
              <Button
                key={amount}
                variant="outline"
                size="sm"
                onClick={() => {
                  if (amount === 'max') {
                    setShares(type === 'buy' ? maxBuyShares : maxSellShares);
                  } else {
                    setShares(amount as number);
                  }
                }}
              >
                {amount === 'max' ? '最大' : amount}
              </Button>
            ))}
          </div>
          
          {/* 费用计算 */}
          <Card className="bg-slate-50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                费用明细
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">成交金额:</span>
                <span>¥{(shares * stock.currentPrice).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">手续费(万三):</span>
                <span>¥{estimatedCommission.toFixed(2)}</span>
              </div>
              {type === 'sell' && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">印花税(千一):</span>
                  <span>¥{estimatedTax.toFixed(2)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between font-medium">
                <span>{type === 'buy' ? '需支付:' : '预计获得:'}</span>
                <span className={type === 'buy' ? 'text-red-500' : 'text-green-500'}>
                  ¥{estimatedCost.toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>
          
          {/* 可用资金提示 */}
          {type === 'buy' && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertCircle className="h-4 w-4" />
              <span>可用资金: ¥{availableFunds.toFixed(2)}，最大可买 {maxBuyShares} 手</span>
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            取消
          </Button>
          <Button
            onClick={handleTrade}
            className={type === 'buy' ? 'bg-green-500 hover:bg-green-600' : 'bg-red-500 hover:bg-red-600'}
          >
            {type === 'buy' ? '确认买入' : '确认卖出'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
