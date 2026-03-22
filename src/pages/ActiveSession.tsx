import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { Navigate } from 'react-router-dom';
import { AlertTriangle, TrendingUp, TrendingDown, Clock, CheckCircle2, XCircle, Undo2, Ban, DollarSign } from 'lucide-react';
import { TradeDirection, TradeResult } from '../types';

export const ActiveSession: React.FC = () => {
  const { activeSession, settings, logTrade, stopSession, undoLastTrade } = useTrading();
  
  const [asset, setAsset] = useState('EUR/USD');
  const [payout, setPayout] = useState(settings.defaultPayoutPercent);
  const [direction, setDirection] = useState<TradeDirection>('CALL');
  const [notes, setNotes] = useState('');

  if (!activeSession) {
    return <Navigate to="/" replace />;
  }

  const nextTradeAmount = activeSession.trades.length > 0 
    ? activeSession.trades[activeSession.trades.length - 1].nextTradeAmount 
    : activeSession.minTradeAmount;

  const currentStreak = activeSession.trades.reduce((streak, trade) => {
    if (trade.result === 'WIN') return streak > 0 ? streak + 1 : 1;
    if (trade.result === 'LOSS') return streak < 0 ? streak - 1 : -1;
    return streak;
  }, 0);

  const calculateSafeLosses = (balance: number, initialTradeAmount: number, multiplier: number) => {
    if (balance <= 0 || initialTradeAmount <= 0) return 0;
    let count = 0;
    let remainingBalance = balance;
    let nextTrade = initialTradeAmount;

    while (remainingBalance >= nextTrade) {
      remainingBalance -= nextTrade;
      count++;
      nextTrade = nextTrade * (multiplier > 0 ? multiplier : 1);
      if (count > 1000) break; // safety break
    }
    return count;
  };

  const safeLosses = calculateSafeLosses(activeSession.currentBalance, nextTradeAmount, settings.lossMultiplier);

  const handleLogTrade = (result: TradeResult) => {
    logTrade(asset, payout, direction, result, notes);
    setNotes('');
  };

  const isPayoutWarning = payout < 80 || payout > 95;
  const isInsufficientBalance = activeSession.currentBalance < nextTradeAmount;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
            <span className="relative flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500"></span>
            </span>
            Active Session
          </h1>
          <p className="text-zinc-400 mt-1">
            Started at {new Date(activeSession.startTime).toLocaleTimeString()}
          </p>
        </div>
        <button
          onClick={stopSession}
          className="flex items-center gap-2 bg-zinc-800 hover:bg-red-500/20 hover:text-red-500 text-zinc-300 px-4 py-2 rounded-lg font-medium transition-colors"
        >
          <Ban className="w-4 h-4" />
          Stop Session
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <p className="text-sm font-medium text-zinc-400">Current Balance</p>
          <h3 className="text-2xl font-bold text-white mt-1 font-mono">${activeSession.currentBalance.toFixed(2)}</h3>
          <p className={`text-xs mt-2 font-medium ${activeSession.currentBalance >= activeSession.startingBalance ? 'text-emerald-500' : 'text-red-500'}`}>
            {activeSession.currentBalance >= activeSession.startingBalance ? '+' : '-'}${Math.abs(activeSession.currentBalance - activeSession.startingBalance).toFixed(2)} Session P/L
          </p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <p className="text-sm font-medium text-zinc-400">W / L</p>
          <h3 className="text-2xl font-bold text-white mt-1">
            <span className="text-emerald-500">{activeSession.wins}</span>
            <span className="text-zinc-600 mx-2">/</span>
            <span className="text-red-500">{activeSession.losses}</span>
          </h3>
          <p className="text-xs mt-2 font-medium text-zinc-500">
            Limits: {settings.maxWinsPerSession}W / {settings.maxLossesPerSession}L
          </p>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <p className="text-sm font-medium text-zinc-400">Current Streak</p>
          <h3 className={`text-2xl font-bold mt-1 ${currentStreak > 0 ? 'text-emerald-500' : currentStreak < 0 ? 'text-red-500' : 'text-zinc-300'}`}>
            {currentStreak > 0 ? `+${currentStreak} W` : currentStreak < 0 ? `${currentStreak} L` : '0'}
          </h3>
        </div>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <p className="text-sm font-medium text-zinc-400">Safe Losses</p>
          <h3 className="text-2xl font-bold text-white mt-1">{safeLosses}</h3>
          <p className="text-xs mt-2 font-medium text-zinc-500">
            Trades until blown
          </p>
        </div>
        <div className="bg-zinc-900 border border-emerald-500/30 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <DollarSign className="w-16 h-16 text-emerald-500" />
          </div>
          <p className="text-sm font-medium text-emerald-400">Next Trade Amount</p>
          <h3 className="text-3xl font-bold text-white mt-1 font-mono">${nextTradeAmount.toFixed(2)}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trade Entry Form */}
        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
            Log Next Trade
          </h2>

          {isInsufficientBalance && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-bold text-red-500">Insufficient Balance</h4>
                <p className="text-sm text-red-400/90 mt-1">
                  Your current balance (${activeSession.currentBalance.toFixed(2)}) is lower than the next required trade amount (${nextTradeAmount.toFixed(2)}). A trade in this amount is not possible and the session will end until sufficient balance is available.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400">Asset Pair</label>
              <input
                type="text"
                value={asset}
                onChange={(e) => setAsset(e.target.value.toUpperCase())}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 uppercase font-mono"
                placeholder="EUR/USD"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-zinc-400 flex justify-between">
                Payout %
                {isPayoutWarning && (
                  <span className="text-orange-500 flex items-center gap-1 text-xs">
                    <AlertTriangle className="w-3 h-3" /> Outside 80-95%
                  </span>
                )}
              </label>
              <input
                type="number"
                value={payout}
                onChange={(e) => setPayout(Number(e.target.value))}
                className={`w-full bg-zinc-950 border rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 font-mono ${
                  isPayoutWarning ? 'border-orange-500/50 focus:ring-orange-500/50' : 'border-zinc-800 focus:ring-emerald-500/50'
                }`}
              />
            </div>
          </div>

          <div className="space-y-2 mb-8">
            <label className="text-sm font-medium text-zinc-400">Direction</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setDirection('CALL')}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-all ${
                  direction === 'CALL' 
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20 ring-2 ring-emerald-500 ring-offset-2 ring-offset-zinc-900' 
                    : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-emerald-400'
                }`}
              >
                <TrendingUp className="w-6 h-6" /> CALL
              </button>
              <button
                onClick={() => setDirection('PUT')}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-all ${
                  direction === 'PUT' 
                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/20 ring-2 ring-red-500 ring-offset-2 ring-offset-zinc-900' 
                    : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-red-400'
                }`}
              >
                <TrendingDown className="w-6 h-6" /> PUT
              </button>
            </div>
          </div>

          <div className="space-y-2 mb-8">
            <label className="text-sm font-medium text-zinc-400">Notes (Optional)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
              placeholder="Why did you take this trade?"
            />
          </div>

          <div className="pt-6 border-t border-zinc-800">
            <p className="text-sm font-medium text-zinc-400 mb-4 text-center">Log Result for ${nextTradeAmount.toFixed(2)} Trade</p>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => handleLogTrade('WIN')}
                disabled={isInsufficientBalance}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg ${
                  isInsufficientBalance 
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/20'
                }`}
              >
                <CheckCircle2 className="w-6 h-6" /> WIN
              </button>
              <button
                onClick={() => handleLogTrade('LOSS')}
                disabled={isInsufficientBalance}
                className={`flex items-center justify-center gap-2 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg ${
                  isInsufficientBalance 
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
                    : 'bg-red-600 hover:bg-red-500 text-white shadow-red-900/20'
                }`}
              >
                <XCircle className="w-6 h-6" /> LOSS
              </button>
            </div>
          </div>
        </div>

        {/* Recent Trades Sidebar */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-white">Recent Trades</h2>
            {activeSession.trades.length > 0 && (
              <button 
                onClick={undoLastTrade}
                className="text-zinc-400 hover:text-white flex items-center gap-1 text-sm bg-zinc-800 px-2 py-1 rounded"
              >
                <Undo2 className="w-4 h-4" /> Undo
              </button>
            )}
          </div>
          
          <div className="flex-1 overflow-y-auto pr-2 space-y-3">
            {activeSession.trades.length === 0 ? (
              <div className="text-center py-12 text-zinc-500 text-sm">
                No trades logged in this session yet.
              </div>
            ) : (
              [...activeSession.trades].reverse().map((trade) => (
                <div key={trade.id} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-zinc-500">#{trade.tradeNumber}</span>
                      <span className="font-bold text-white font-mono">{trade.asset}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${
                        trade.direction === 'CALL' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                      }`}>
                        {trade.direction}
                      </span>
                    </div>
                    <span className={`font-bold ${trade.result === 'WIN' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {trade.result}
                    </span>
                  </div>
                  <div className="flex justify-between items-end text-sm">
                    <div className="text-zinc-400 font-mono">
                      ${trade.tradeAmount.toFixed(2)} @ {trade.payoutPercent}%
                    </div>
                    <div className={`font-mono font-medium ${trade.profitOrLoss >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {trade.profitOrLoss >= 0 ? '+' : '-'}${Math.abs(trade.profitOrLoss).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};


