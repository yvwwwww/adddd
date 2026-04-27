'use client';

import { useState } from 'react';
import { useTrading } from '@/context/TradingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { History, TrendingUp, TrendingDown, Download } from 'lucide-react';

export default function TradeHistory() {
  const { state } = useTrading();
  const [filterType, setFilterType] = useState<'all' | 'buy' | 'sell'>('all');
  
  const filteredRecords = state.tradeRecords
    .filter(record => filterType === 'all' || record.type === filterType)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const exportToCSV = () => {
    const headers = ['日期时间', '股票代码', '股票名称', '类型', '数量', '价格', '金额', '手续费', '印花税', '盈亏'];
    const rows = filteredRecords.map(record => [
      record.date,
      record.code,
      record.name,
      record.type === 'buy' ? '买入' : '卖出',
      record.shares,
      record.price,
      record.amount,
      record.commission,
      record.tax,
      record.profitLoss,
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `交易记录_${state.simTime.currentDate}.csv`;
    link.click();
  };
  
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <History className="h-5 w-5" />
            交易记录
          </span>
          <div className="flex gap-2">
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={filterType === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterType('all')}
              >
                全部
              </Button>
              <Button
                size="sm"
                variant={filterType === 'buy' ? 'default' : 'outline'}
                className={filterType === 'buy' ? 'bg-green-500' : ''}
                onClick={() => setFilterType('buy')}
              >
                买入
              </Button>
              <Button
                size="sm"
                variant={filterType === 'sell' ? 'default' : 'outline'}
                className={filterType === 'sell' ? 'bg-red-500' : ''}
                onClick={() => setFilterType('sell')}
              >
                卖出
              </Button>
            </div>
            <Button size="sm" variant="outline" onClick={exportToCSV}>
              <Download className="h-4 w-4 mr-1" />
              导出
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {filteredRecords.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <History className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>暂无交易记录</p>
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>日期时间</TableHead>
                  <TableHead>股票</TableHead>
                  <TableHead className="text-center">类型</TableHead>
                  <TableHead className="text-right">数量</TableHead>
                  <TableHead className="text-right">价格</TableHead>
                  <TableHead className="text-right">金额</TableHead>
                  <TableHead className="text-right">费用</TableHead>
                  <TableHead className="text-right">盈亏</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="text-xs">
                      <div>{record.date.split(' ')[0]}</div>
                      <div className="text-muted-foreground">{record.date.split(' ')[1]}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{record.name}</div>
                      <div className="text-xs text-muted-foreground font-mono">{record.code}</div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge className={record.type === 'buy' ? 'bg-green-500' : 'bg-red-500'}>
                        {record.type === 'buy' ? '买入' : '卖出'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{record.shares}</TableCell>
                    <TableCell className="text-right font-mono">¥{record.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-mono">¥{record.amount.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-xs">
                      <div className="text-muted-foreground">
                        手续费: ¥{record.commission.toFixed(2)}
                      </div>
                      {record.tax > 0 && (
                        <div className="text-orange-500">
                          印花税: ¥{record.tax.toFixed(2)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {record.profitLoss !== 0 && (
                        <div className={`flex items-center justify-end ${record.profitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {record.profitLoss >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                          <span className="font-medium">
                            {record.profitLoss >= 0 ? '+' : ''}{record.profitLoss.toFixed(2)}
                          </span>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            
            {/* 统计汇总 */}
            <div className="mt-4 p-4 bg-slate-50 rounded-lg">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">交易次数:</span>
                  <div className="font-medium">{filteredRecords.length} 笔</div>
                </div>
                <div>
                  <span className="text-muted-foreground">买入次数:</span>
                  <div className="font-medium text-green-600">
                    {filteredRecords.filter(r => r.type === 'buy').length} 笔
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">卖出次数:</span>
                  <div className="font-medium text-red-600">
                    {filteredRecords.filter(r => r.type === 'sell').length} 笔
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">已实现盈亏:</span>
                  <div className={`font-medium ${state.account.realizedProfitLoss >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {state.account.realizedProfitLoss >= 0 ? '+' : ''}¥{state.account.realizedProfitLoss.toFixed(2)}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
