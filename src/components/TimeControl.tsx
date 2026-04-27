'use client';

import { useTrading } from '@/context/TradingContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, Calendar, Clock } from 'lucide-react';
import { parseISO, isWeekend } from 'date-fns';

export default function TimeControl() {
  const { state, nextDay, prevDay, setSpeed, togglePause, resetSimulation } = useTrading();
  const { simTime, tradingDays, currentDayIndex } = state;
  
  const handleDateChange = (date: string) => {
    const index = tradingDays.indexOf(date);
    if (index >= 0) {
      // 需要通过多次nextDay来调整到目标日期
      const diff = index - currentDayIndex;
      if (diff > 0) {
        for (let i = 0; i < diff; i++) {
          nextDay();
        }
      } else if (diff < 0) {
        for (let i = 0; i < Math.abs(diff); i++) {
          prevDay();
        }
      }
    }
  };
  
  const progress = (currentDayIndex / (tradingDays.length - 1)) * 100;
  
  return (
    <Card className="bg-gradient-to-r from-slate-800 to-slate-900 text-white border-slate-700">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            模拟时间控制
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={simTime.isPaused ? 'secondary' : 'default'} className={simTime.isPaused ? 'bg-yellow-500' : 'bg-green-500'}>
              {simTime.isPaused ? '已暂停' : '运行中'}
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 当前日期和时间 */}
        <div className="flex items-center justify-between bg-slate-800/50 p-3 rounded-lg">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-400" />
            <div>
              <div className="text-xs text-slate-400">当前日期</div>
              <div className="font-medium">{simTime.currentDate}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-orange-400" />
            <div>
              <div className="text-xs text-slate-400">模拟时间</div>
              <div className="font-medium">{simTime.currentTime}</div>
            </div>
          </div>
        </div>
        
        {/* 日期选择器 */}
        <div className="flex items-center gap-2">
          <select
            className="flex-1 h-9 rounded-md border border-slate-600 bg-slate-800 px-3 text-sm text-white"
            value={simTime.currentDate}
            onChange={(e) => handleDateChange(e.target.value)}
          >
            {tradingDays.map((day) => (
              <option key={day} value={day}>
                {day} {isWeekend(parseISO(day)) ? '(周末)' : ''}
              </option>
            ))}
          </select>
        </div>
        
        {/* 进度条 */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>5月1日</span>
            <span>6月29日</span>
          </div>
          <div className="relative h-2 bg-slate-700 rounded-full overflow-hidden">
            <div 
              className="absolute h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>第 {currentDayIndex + 1} 天</span>
            <span>共 {tradingDays.length} 个交易日</span>
          </div>
        </div>
        
        {/* 控制按钮 */}
        <div className="flex items-center justify-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="border-slate-600 text-white hover:bg-slate-700"
            onClick={resetSimulation}
          >
            <RotateCcw className="h-4 w-4 mr-1" />
            重置
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="border-slate-600 text-white hover:bg-slate-700"
            onClick={prevDay}
            disabled={currentDayIndex === 0}
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant={simTime.isPaused ? 'default' : 'destructive'}
            className="w-12"
            onClick={togglePause}
          >
            {simTime.isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="border-slate-600 text-white hover:bg-slate-700"
            onClick={nextDay}
            disabled={currentDayIndex === tradingDays.length - 1}
          >
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>
        
        {/* 速度控制 */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-slate-400">
            <span>模拟速度</span>
            <span>{simTime.speed}x</span>
          </div>
          <Slider
            value={[simTime.speed]}
            min={1}
            max={10}
            step={1}
            onValueChange={(value) => setSpeed(value[0])}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-slate-500">
            <span>1x</span>
            <span>5x</span>
            <span>10x</span>
          </div>
        </div>
        
        {/* 提示信息 */}
        <div className="text-xs text-slate-400 bg-slate-800/30 p-2 rounded">
          <p>提示：使用日期选择器或按钮跳转交易日。每个交易日为一次模拟Tick。</p>
        </div>
      </CardContent>
    </Card>
  );
}
