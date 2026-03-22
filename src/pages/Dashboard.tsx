import React from 'react';
import { useTrading } from '../context/TradingContext';
import { Play, TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { sessions, activeSession, settings, startSession } = useTrading();
  const navigate = useNavigate();

  const totalSessions = sessions.length;
  const totalTrades = sessions.reduce((acc, s) => acc + s.totalTrades, 0);
  const totalWins = sessions.reduce((acc, s) => acc + s.wins, 0);
  const totalLosses = sessions.reduce((acc, s) => acc + s.losses, 0);
  const winRate = totalTrades > 0 ? ((totalWins / totalTrades) * 100).toFixed(1) : '0.0';
  
  const totalProfit = sessions.reduce((acc, s) => acc + (s.currentBalance - s.startingBalance), 0);

  const handleStartSession = () => {
    startSession(
      settings.defaultStartingBalance,
      settings.defaultMinTradeAmount,
      settings.defaultPayoutPercent
    );
    navigate('/session');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-zinc-400 mt-1">Overview of your trading performance.</p>
        </div>
        
        {activeSession ? (
          <button
            onClick={() => navigate('/session')}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-900/20"
          >
            <Activity className="w-5 h-5" />
            Resume Active Session
          </button>
        ) : (
          <button
            onClick={handleStartSession}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-indigo-900/20"
          >
            <Play className="w-5 h-5" />
            Start New Session
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Profit/Loss"
          value={`${totalProfit >= 0 ? '+' : '-'}$${Math.abs(totalProfit).toFixed(2)}`}
          icon={DollarSign}
          trend={totalProfit >= 0 ? 'up' : 'down'}
          valueColor={totalProfit >= 0 ? 'text-emerald-500' : 'text-red-500'}
        />
        <StatCard
          title="Win Rate"
          value={`${winRate}%`}
          icon={Activity}
          trend={parseFloat(winRate) >= 50 ? 'up' : 'down'}
        />
        <StatCard
          title="Total Trades"
          value={totalTrades.toString()}
          icon={TrendingUp}
        />
        <StatCard
          title="Total Sessions"
          value={totalSessions.toString()}
          icon={LayoutDashboard}
        />
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Recent Sessions</h2>
        {sessions.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            No trading sessions yet. Start a new session to see your history.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-zinc-400">
              <thead className="text-xs uppercase bg-zinc-800/50 text-zinc-300">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Trades</th>
                  <th className="px-4 py-3">W/L</th>
                  <th className="px-4 py-3 rounded-tr-lg text-right">P/L</th>
                </tr>
              </thead>
              <tbody>
                {sessions.slice(0, 5).map((session) => {
                  const pl = session.currentBalance - session.startingBalance;
                  return (
                    <tr key={session.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                      <td className="px-4 py-3 font-medium text-zinc-200">
                        {new Date(session.startTime).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          session.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500' :
                          session.status === 'STOPPED_WIN_LIMIT' ? 'bg-blue-500/10 text-blue-500' :
                          session.status === 'STOPPED_LOSS_LIMIT' ? 'bg-red-500/10 text-red-500' :
                          'bg-zinc-500/10 text-zinc-400'
                        }`}>
                          {session.status.replace(/_/g, ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3">{session.totalTrades}</td>
                      <td className="px-4 py-3">{session.wins} / {session.losses}</td>
                      <td className={`px-4 py-3 text-right font-mono font-medium ${pl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                        {pl >= 0 ? '+' : '-'}${Math.abs(pl).toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, trend, valueColor = "text-white" }: { title: string, value: string, icon: any, trend?: 'up' | 'down', valueColor?: string }) => (
  <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-zinc-400">{title}</p>
      <h3 className={`text-2xl font-bold mt-2 ${valueColor}`}>{value}</h3>
    </div>
    <div className={`p-3 rounded-xl ${
      trend === 'up' ? 'bg-emerald-500/10 text-emerald-500' : 
      trend === 'down' ? 'bg-red-500/10 text-red-500' : 
      'bg-indigo-500/10 text-indigo-500'
    }`}>
      <Icon className="w-5 h-5" />
    </div>
  </div>
);

import { LayoutDashboard } from 'lucide-react';
