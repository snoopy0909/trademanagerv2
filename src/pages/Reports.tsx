import React from 'react';
import { useTrading } from '../context/TradingContext';
import { Printer, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from 'recharts';

export const Reports: React.FC = () => {
  const { sessions } = useTrading();

  const allTrades = sessions
    .flatMap((s) => s.trades)
    .sort((a, b) => a.timestamp - b.timestamp);

  const balanceData = allTrades.map((trade, index) => ({
    name: `Trade ${index + 1}`,
    balance: trade.balanceAfterTrade,
  }));

  const wins = allTrades.filter((t) => t.result === 'WIN').length;
  const losses = allTrades.filter((t) => t.result === 'LOSS').length;

  const winLossData = [
    { name: 'Wins', value: wins },
    { name: 'Losses', value: losses },
  ];

  const payoutGroups = allTrades.reduce((acc, trade) => {
    const group = `${trade.payoutPercent}%`;
    acc[group] = (acc[group] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const payoutData = Object.entries(payoutGroups).map(([name, value]) => ({
    name,
    value,
  }));

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const currentMonthTrades = allTrades.filter(trade => {
    const d = new Date(trade.timestamp);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const weeklyDataMap = new Map<number, { week: string, wins: number, losses: number, pl: number }>();
  
  currentMonthTrades.forEach(trade => {
    const d = new Date(trade.timestamp);
    const firstDay = new Date(d.getFullYear(), d.getMonth(), 1).getDay();
    const weekNum = Math.ceil((d.getDate() + firstDay) / 7);
    
    if (!weeklyDataMap.has(weekNum)) {
      weeklyDataMap.set(weekNum, { week: `Week ${weekNum}`, wins: 0, losses: 0, pl: 0 });
    }
    
    const weekData = weeklyDataMap.get(weekNum)!;
    if (trade.result === 'WIN') weekData.wins++;
    if (trade.result === 'LOSS') weekData.losses++;
    weekData.pl += trade.profitOrLoss;
  });

  const weeklyData = Array.from(weeklyDataMap.values()).sort((a, b) => a.week.localeCompare(b.week));

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    const element = document.getElementById('report-content');
    if (!element) return;
    
    try {
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#09090b', useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('trade2trade-report.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  const COLORS = ['#10b981', '#ef4444'];
  const PIE_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Reports</h1>
          <p className="text-zinc-400 mt-1">Visual analysis of your trading performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            onClick={handleDownloadPdf}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <Download className="w-4 h-4" />
            Save PDF
          </button>
        </div>
      </div>

      <div id="report-content" className="space-y-8 pb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Balance Over Time */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 lg:col-span-2">
          <h2 className="text-xl font-semibold text-white mb-6">Balance Over Time</h2>
          <div className="h-80 w-full">
            {balanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={balanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="name" stroke="#71717a" tick={{ fill: '#71717a' }} />
                  <YAxis stroke="#71717a" tick={{ fill: '#71717a' }} domain={['auto', 'auto']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff' }}
                    itemStyle={{ color: '#10b981' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="balance"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 8, fill: '#10b981' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500">
                Not enough data to display chart.
              </div>
            )}
          </div>
        </div>

        {/* Win / Loss Ratio */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Win / Loss Ratio</h2>
          <div className="h-64 w-full">
            {allTrades.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={winLossData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                  <XAxis type="number" stroke="#71717a" tick={{ fill: '#71717a' }} />
                  <YAxis dataKey="name" type="category" stroke="#71717a" tick={{ fill: '#71717a' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff' }}
                    cursor={{ fill: '#27272a' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={40}>
                    {winLossData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500">
                Not enough data to display chart.
              </div>
            )}
          </div>
        </div>

        {/* Payout Usage */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Payout Usage</h2>
          <div className="h-64 w-full">
            {payoutData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={payoutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {payoutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-zinc-500">
                Not enough data to display chart.
              </div>
            )}
          </div>
        </div>

        {/* Session Performance */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6">Session Performance</h2>
          <div className="space-y-4">
            {sessions.slice(0, 5).map((session, i) => {
              const pl = session.currentBalance - session.startingBalance;
              return (
                <div key={session.id} className="flex items-center justify-between p-4 bg-zinc-950 rounded-xl border border-zinc-800/50">
                  <div>
                    <p className="text-sm font-medium text-white">Session {sessions.length - i}</p>
                    <p className="text-xs text-zinc-500">{new Date(session.startTime).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-mono font-bold ${pl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {pl >= 0 ? '+' : '-'}${Math.abs(pl).toFixed(2)}
                    </p>
                    <p className="text-xs text-zinc-400">{session.wins}W / {session.losses}L</p>
                  </div>
                </div>
              );
            })}
            {sessions.length === 0 && (
              <div className="text-center py-8 text-zinc-500">
                No sessions completed yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Weekly Report */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-6">Weekly Report (Current Month)</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 text-sm">
                <th className="pb-3 font-medium">Week</th>
                <th className="pb-3 font-medium text-center">Wins</th>
                <th className="pb-3 font-medium text-center">Losses</th>
                <th className="pb-3 font-medium text-center">Win Rate</th>
                <th className="pb-3 font-medium text-right">Net P/L</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {weeklyData.map((data, index) => {
                const totalTrades = data.wins + data.losses;
                const winRate = totalTrades > 0 ? ((data.wins / totalTrades) * 100).toFixed(1) : '0.0';
                return (
                  <tr key={index} className="border-b border-zinc-800/50 last:border-0">
                    <td className="py-4 font-medium text-white">{data.week}</td>
                    <td className="py-4 text-center text-emerald-500 font-medium">{data.wins}</td>
                    <td className="py-4 text-center text-red-500 font-medium">{data.losses}</td>
                    <td className="py-4 text-center text-zinc-300">{winRate}%</td>
                    <td className={`py-4 text-right font-mono font-bold ${data.pl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {data.pl >= 0 ? '+' : '-'}${Math.abs(data.pl).toFixed(2)}
                    </td>
                  </tr>
                );
              })}
              {weeklyData.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-500">
                    No trades recorded this month.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      </div>
    </div>
  );
};
