'use client';

import { TradingProvider } from '@/context/TradingContext';
import AccountOverview from '@/components/AccountOverview';
import StockList from '@/components/StockList';
import PositionList from '@/components/PositionList';
import TradeHistory from '@/components/TradeHistory';
import ProfitChart from '@/components/ProfitChart';
import TimeControl from '@/components/TimeControl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Stock as StockType } from '@/types';
import { useState } from 'react';
import StockDetail from '@/components/StockDetail';
import { 
  TrendingUp, 
  Briefcase, 
  History, 
  BarChart3, 
  Info
} from 'lucide-react';

function TradingApp() {
  const [selectedStock, setSelectedStock] = useState<StockType | null>(null);
  const [showLeftPanel] = useState(true);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* 头部 */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">模拟股票交易系统</h1>
                <p className="text-xs text-muted-foreground">2026年5月1日 - 6月29日</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="font-normal">
                <span className="mr-1">初始资金:</span>
                <span className="font-medium">¥500,000</span>
              </Badge>
              <div className="text-sm text-muted-foreground">
                v1.0.0
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* 主内容 */}
      <main className="container mx-auto px-4 py-6">
        {/* 账户概览 */}
        <div className="mb-6">
          <AccountOverview />
        </div>
        
        {/* 主要布局 */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* 左侧：行情列表 */}
          <div className={`lg:col-span-3 ${showLeftPanel ? '' : 'hidden lg:block'}`}>
            <Tabs defaultValue="market" className="h-full">
              <TabsList className="grid w-full grid-cols-4 mb-4">
                <TabsTrigger value="market" className="gap-2">
                  <TrendingUp className="h-4 w-4" />
                  行情
                </TabsTrigger>
                <TabsTrigger value="positions" className="gap-2">
                  <Briefcase className="h-4 w-4" />
                  持仓
                </TabsTrigger>
                <TabsTrigger value="history" className="gap-2">
                  <History className="h-4 w-4" />
                  记录
                </TabsTrigger>
                <TabsTrigger value="analysis" className="gap-2">
                  <BarChart3 className="h-4 w-4" />
                  分析
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="market" className="mt-0">
                <StockList />
              </TabsContent>
              
              <TabsContent value="positions" className="mt-0">
                <PositionList />
              </TabsContent>
              
              <TabsContent value="history" className="mt-0">
                <TradeHistory />
              </TabsContent>
              
              <TabsContent value="analysis" className="mt-0">
                <ProfitChart />
              </TabsContent>
            </Tabs>
          </div>
          
          {/* 右侧：时间控制 */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <TimeControl />
              
              {/* 快捷操作 */}
              <Card className="mt-4">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    使用说明
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground space-y-2">
                  <p>1. 选择日期查看历史行情</p>
                  <p>2. 在行情列表买入/卖出股票</p>
                  <p>3. 查看持仓和收益分析</p>
                  <p>4. 导出交易记录进行分析</p>
                  <div className="pt-2 border-t mt-2">
                    <p className="font-medium text-foreground">手续费说明:</p>
                    <p>买入: 万三佣金（最低5元）</p>
                    <p>卖出: 万三佣金 + 千一印花税</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      {/* 底部 */}
      <footer className="bg-white border-t mt-8">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div>
              模拟交易仅供学习交流，不构成投资建议
            </div>
            <div className="flex items-center gap-4">
              <span>交易时间: 9:30-11:30, 13:00-15:00</span>
            </div>
          </div>
        </div>
      </footer>
      
      {/* 股票详情弹窗 */}
      {selectedStock && (
        <StockDetail 
          stock={selectedStock} 
          onClose={() => setSelectedStock(null)} 
        />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <TradingProvider>
      <TradingApp />
    </TradingProvider>
  );
}
