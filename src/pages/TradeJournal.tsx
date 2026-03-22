import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { Download, Search, Filter } from 'lucide-react';

export const TradeJournal: React.FC = () => {
  const { sessions } = useTrading();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterResult, setFilterResult] = useState<string>('ALL');

  const allTrades = sessions.flatMap((session) => 
    session.trades.map(trade => ({
      ...trade,
      sessionDate: session.startTime
    }))
  ).sort((a, b) => b.timestamp - a.timestamp);

  const filteredTrades = allTrades.filter(trade => {
    const matchesSearch = trade.asset.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          trade.notes.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesResult = filterResult === 'ALL' || trade.result === filterResult;
    return matchesSearch && matchesResult;
  });

  const exportCSV = () => {
    const headers = ['Date', 'Time', 'Session ID', 'Trade #', 'Asset', 'Direction', 'Amount', 'Payout %', 'Result', 'P/L', 'Balance After', 'Notes'];
    const csvContent = [
      headers.join(','),
      ...filteredTrades.map(t => [
        new Date(t.timestamp).toLocaleDateString(),
        new Date(t.timestamp).toLocaleTimeString(),
        t.sessionId,
        t.tradeNumber,
        t.asset,
        t.direction,
        t.tradeAmount.toFixed(2),
        t.payoutPercent,
        t.result,
        `${t.profitOrLoss >= 0 ? '+' : '-'}$${Math.abs(t.profitOrLoss).toFixed(2)}`,
        t.balanceAfterTrade.toFixed(2),
        `"${t.notes.replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `trade_journal_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Trade Journal</h1>
          <p className="text-zinc-400 mt-1">Detailed history of all your trades.</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg font-medium transition-colors border border-zinc-700"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search assets or notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
            />
          </div>
          <div className="relative w-full md:w-48">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <select
              value={filterResult}
              onChange={(e) => setFilterResult(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 appearance-none"
            >
              <option value="ALL">All Results</option>
              <option value="WIN">Wins Only</option>
              <option value="LOSS">Losses Only</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-zinc-400">
            <thead className="text-xs uppercase bg-zinc-800/50 text-zinc-300">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">Date/Time</th>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Dir</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payout</th>
                <th className="px-4 py-3">Result</th>
                <th className="px-4 py-3 text-right">P/L</th>
                <th className="px-4 py-3 text-right rounded-tr-lg">Balance</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrades.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-zinc-500">
                    No trades found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredTrades.map((trade) => (
                  <tr key={trade.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-200">{new Date(trade.timestamp).toLocaleDateString()}</div>
                      <div className="text-xs text-zinc-500">{new Date(trade.timestamp).toLocaleTimeString()}</div>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-white">{trade.asset}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${
                        trade.direction === 'CALL' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                      }`}>
                        {trade.direction}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono">${trade.tradeAmount.toFixed(2)}</td>
                    <td className="px-4 py-3 font-mono">{trade.payoutPercent}%</td>
                    <td className="px-4 py-3 font-bold">
                      <span className={trade.result === 'WIN' ? 'text-emerald-500' : 'text-red-500'}>
                        {trade.result}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-right font-mono font-medium ${trade.profitOrLoss >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {trade.profitOrLoss >= 0 ? '+' : '-'}${Math.abs(trade.profitOrLoss).toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-white">
                      ${trade.balanceAfterTrade.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
