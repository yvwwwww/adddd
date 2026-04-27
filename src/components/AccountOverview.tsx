'use client';

import { useTrading } from '@/context/TradingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, TrendingDown, Wallet, BarChart3, DollarSign, Percent } from 'lucide-react';

export default function AccountOverview() {
  const { state } = useTrading();
  const { account } = state;
  
  const isProfit = account.totalProfitLoss >= 0;
  const isUnrealizedProfit = account.unrealizedProfitLoss >= 0;
  const isRealizedProfit = account.realizedProfitLoss >= 0;
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 总资产 */}
      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-blue-600 flex items-center gap-2">
            <Wallet className="h-4 w-4" />
            总资产
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-700">
            ¥{account.totalAssets.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
          <div className={`flex items-center mt-1 text-sm ${isProfit ? 'text-green-600' : 'text-red-600'}`}>
            {isProfit ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
            <span>{isProfit ? '+' : ''}{account.totalProfitLoss.toFixed(2)}</span>
            <span className="ml-1">({isProfit ? '+' : ''}{account.totalProfitLossPercent.toFixed(2)}%)</span>
          </div>
        </CardContent>
      </Card>
      
      {/* 可用资金 */}
      <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-green-600 flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            可用资金
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-700">
            ¥{account.availableFunds.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-green-600 mt-1">
            持仓市值: ¥{account.marketValue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
        </CardContent>
      </Card>
      
      {/* 持仓市值 */}
      <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-purple-600 flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            持仓市值
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-purple-700">
            ¥{account.marketValue.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
          </div>
          <div className={`flex items-center mt-1 text-sm ${isUnrealizedProfit ? 'text-green-600' : 'text-red-600'}`}>
            {isUnrealizedProfit ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
            <span>浮动{isUnrealizedProfit ? '+' : ''}{account.unrealizedProfitLoss.toFixed(2)}</span>
          </div>
        </CardContent>
      </Card>
      
      {/* 盈亏统计 */}
      <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-orange-600 flex items-center gap-2">
            <Percent className="h-4 w-4" />
            盈亏统计
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-xs text-orange-600">已实现:</span>
              <Badge variant={isRealizedProfit ? 'default' : 'destructive'} className={isRealizedProfit ? 'bg-green-500' : 'bg-red-500'}>
                {isRealizedProfit ? '+' : ''}{account.realizedProfitLoss.toFixed(2)}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-orange-600">浮动:</span>
              <Badge variant={isUnrealizedProfit ? 'default' : 'destructive'} className={isUnrealizedProfit ? 'bg-green-500' : 'bg-red-500'}>
                {isUnrealizedProfit ? '+' : ''}{account.unrealizedProfitLoss.toFixed(2)}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
