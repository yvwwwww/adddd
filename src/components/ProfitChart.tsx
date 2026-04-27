'use client';

import { useTrading } from '@/context/TradingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart, BarChart, Bar } from 'recharts';
import { TrendingUp, TrendingDown, Wallet, BarChart3 } from 'lucide-react';

export default function ProfitChart() {
  const { state } = useTrading();
  
  // 资产变化数据
  const assetData = state.assetHistory.map(item => ({
    date: item.date.slice(5), // MM-DD格式
    totalAssets: item.totalAssets,
    availableFunds: item.availableFunds,
    marketValue: item.marketValue,
    profitLoss: item.profitLoss,
    profit: item.totalAssets - 500000,
  }));
  
  // 每日盈亏数据
  const dailyPLData = state.assetHistory.map((item, index) => ({
    date: item.date.slice(5),
    profitLoss: index === 0 ? 0 : item.profitLoss,
  })).filter(item => item.profitLoss !== 0 || state.assetHistory.length <= 1);
  
  // 持仓分布数据
  const positionData = [
    { name: '可用资金', value: state.account.availableFunds, color: '#3b82f6' },
    ...state.positions.map(pos => ({
      name: pos.name,
      value: pos.marketValue,
      color: pos.profitLoss >= 0 ? '#22c55e' : '#ef4444',
    })),
  ];
  
  // 计算收益率
  const profitRate = ((state.account.totalAssets - 500000) / 500000) * 100;
  
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            收益分析
          </span>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">收益率:</span>
            <span className={`font-bold ${profitRate >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {profitRate >= 0 ? '+' : ''}{profitRate.toFixed(2)}%
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="assets" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="assets">资产曲线</TabsTrigger>
            <TabsTrigger value="daily">每日盈亏</TabsTrigger>
            <TabsTrigger value="distribution">持仓分布</TabsTrigger>
          </TabsList>
          
          {/* 资产曲线 */}
          <TabsContent value="assets" className="space-y-4">
            {assetData.length < 2 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>数据不足，需要更多交易日数据</p>
                </div>
              </div>
            ) : (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={assetData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis domain={['auto', 'auto']} tick={{ fontSize: 12 }} />
                      <Tooltip 
                        formatter={(value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`}
                        labelStyle={{ color: '#888' }}
                      />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="totalAssets" 
                        stroke="#3b82f6" 
                        fill="#3b82f6" 
                        fillOpacity={0.1}
                        name="总资产"
                      />
                      <Area 
                        type="monotone" 
                        dataKey="marketValue" 
                        stroke="#8b5cf6" 
                        fill="#8b5cf6" 
                        fillOpacity={0.1}
                        name="持仓市值"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                
                {/* 统计卡片 */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3 bg-blue-50 rounded-lg text-center">
                    <div className="text-xs text-blue-600 mb-1">初始资金</div>
                    <div className="font-bold text-blue-700">¥500,000</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg text-center">
                    <div className="text-xs text-green-600 mb-1">当前总资产</div>
                    <div className="font-bold text-green-700">
                      ¥{state.account.totalAssets.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div className="p-3 bg-orange-50 rounded-lg text-center">
                    <div className="text-xs text-orange-600 mb-1">累计盈亏</div>
                    <div className={`font-bold ${state.account.totalProfitLoss >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                      {state.account.totalProfitLoss >= 0 ? '+' : ''}¥{state.account.totalProfitLoss.toFixed(2)}
                    </div>
                  </div>
                </div>
              </>
            )}
          </TabsContent>
          
          {/* 每日盈亏 */}
          <TabsContent value="daily" className="space-y-4">
            {dailyPLData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingDown className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>暂无盈亏数据</p>
                </div>
              </div>
            ) : (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyPLData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        formatter={(value: number) => `¥${value.toFixed(2)}`}
                        labelStyle={{ color: '#888' }}
                      />
                      <Legend />
                      <Bar 
                        dataKey="profitLoss" 
                        fill="#22c55e"
                        name="每日盈亏"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                
                {/* 盈亏统计 */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="text-xs text-green-600 mb-1">盈利天数</div>
                    <div className="font-bold text-green-700">
                      {dailyPLData.filter(d => d.profitLoss > 0).length} 天
                    </div>
                  </div>
                  <div className="p-3 bg-red-50 rounded-lg">
                    <div className="text-xs text-red-600 mb-1">亏损天数</div>
                    <div className="font-bold text-red-700">
                      {dailyPLData.filter(d => d.profitLoss < 0).length} 天
                    </div>
                  </div>
                </div>
              </>
            )}
          </TabsContent>
          
          {/* 持仓分布 */}
          <TabsContent value="distribution" className="space-y-4">
            {positionData.length <= 1 ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Wallet className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>暂无持仓分布</p>
                </div>
              </div>
            ) : (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={positionData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        formatter={(value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`}
                      />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        name="市值"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                
                {/* 持仓明细 */}
                <div className="space-y-2">
                  {positionData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-sm">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm font-medium">
                          ¥{item.value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {((item.value / state.account.totalAssets) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
