import React, { createContext, useContext, useEffect, useState } from 'react';
import { AppSettings, Trade, TradingSession, TradeDirection, TradeResult } from '../types';

interface TradingContextType {
  settings: AppSettings;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  sessions: TradingSession[];
  activeSession: TradingSession | null;
  startSession: (startingBalance: number, minTradeAmount: number, defaultPayoutPercent: number) => void;
  stopSession: () => void;
  logTrade: (
    asset: string,
    payoutPercent: number,
    direction: TradeDirection,
    result: TradeResult,
    notes: string
  ) => void;
  undoLastTrade: () => void;
  clearAllData: () => void;
}

const defaultSettings: AppSettings = {
  defaultStartingBalance: 1000,
  defaultMinTradeAmount: 10,
  defaultPayoutPercent: 85,
  lossMultiplier: 2.3,
  maxLossesPerSession: 5,
  maxWinsPerSession: 10,
};

const TradingContext = createContext<TradingContextType | undefined>(undefined);

export const useTrading = () => {
  const context = useContext(TradingContext);
  if (!context) {
    throw new Error('useTrading must be used within a TradingProvider');
  }
  return context;
};

export const TradingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('botm_settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });

  const [sessions, setSessions] = useState<TradingSession[]>(() => {
    const saved = localStorage.getItem('botm_sessions');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('botm_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('botm_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const activeSession = sessions.find((s) => s.status === 'ACTIVE') || null;

  const startSession = (startingBalance: number, minTradeAmount: number, defaultPayoutPercent: number) => {
    if (activeSession) return;

    const newSession: TradingSession = {
      id: Date.now().toString(),
      startTime: Date.now(),
      endTime: null,
      startingBalance,
      currentBalance: startingBalance,
      minTradeAmount,
      defaultPayoutPercent,
      wins: 0,
      losses: 0,
      totalTrades: 0,
      status: 'ACTIVE',
      trades: [],
    };

    setSessions((prev) => [newSession, ...prev]);
  };

  const stopSession = () => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.status !== 'ACTIVE') return s;
        
        let finalStatus: TradingSession['status'] = 'MANUALLY_STOPPED';
        if (s.wins >= settings.maxWinsPerSession) {
          finalStatus = 'STOPPED_WIN_LIMIT';
        } else if (s.losses >= settings.maxLossesPerSession) {
          finalStatus = 'STOPPED_LOSS_LIMIT';
        }
        
        return { ...s, status: finalStatus, endTime: Date.now() };
      })
    );
  };

  const logTrade = (
    asset: string,
    payoutPercent: number,
    direction: TradeDirection,
    result: TradeResult,
    notes: string
  ) => {
    if (!activeSession) return;

    const tradeAmount =
      activeSession.trades.length > 0
        ? activeSession.trades[activeSession.trades.length - 1].nextTradeAmount
        : activeSession.minTradeAmount;

    let profitOrLoss = 0;
    if (result === 'WIN') {
      profitOrLoss = tradeAmount * (payoutPercent / 100);
    } else if (result === 'LOSS') {
      profitOrLoss = -tradeAmount;
    }

    const newBalance = activeSession.currentBalance + profitOrLoss;

    let nextTradeAmount = activeSession.minTradeAmount;
    if (result === 'LOSS') {
      nextTradeAmount = tradeAmount * settings.lossMultiplier;
    }

    const newTrade: Trade = {
      id: Date.now().toString(),
      sessionId: activeSession.id,
      tradeNumber: activeSession.trades.length + 1,
      timestamp: Date.now(),
      asset,
      payoutPercent,
      direction,
      result,
      tradeAmount,
      profitOrLoss,
      balanceAfterTrade: newBalance,
      nextTradeAmount,
      notes,
    };

    const newWins = activeSession.wins + (result === 'WIN' ? 1 : 0);
    const newLosses = activeSession.losses + (result === 'LOSS' ? 1 : 0);

    const updatedSession: TradingSession = {
      ...activeSession,
      currentBalance: newBalance,
      wins: newWins,
      losses: newLosses,
      totalTrades: activeSession.totalTrades + 1,
      status: activeSession.status,
      endTime: null,
      trades: [...activeSession.trades, newTrade],
    };

    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? updatedSession : s))
    );
  };

  const undoLastTrade = () => {
    if (!activeSession || activeSession.trades.length === 0) return;

    const lastTrade = activeSession.trades[activeSession.trades.length - 1];
    const newTrades = activeSession.trades.slice(0, -1);
    
    const newBalance = activeSession.currentBalance - lastTrade.profitOrLoss;
    const newWins = activeSession.wins - (lastTrade.result === 'WIN' ? 1 : 0);
    const newLosses = activeSession.losses - (lastTrade.result === 'LOSS' ? 1 : 0);

    const updatedSession: TradingSession = {
      ...activeSession,
      currentBalance: newBalance,
      wins: newWins,
      losses: newLosses,
      totalTrades: activeSession.totalTrades - 1,
      status: 'ACTIVE', // Revert to active if it was stopped
      endTime: null,
      trades: newTrades,
    };

    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? updatedSession : s))
    );
  };

  const clearAllData = () => {
    setSessions([]);
    setSettings(defaultSettings);
    localStorage.removeItem('botm_sessions');
    localStorage.removeItem('botm_settings');
  };

  return (
    <TradingContext.Provider
      value={{
        settings,
        updateSettings,
        sessions,
        activeSession,
        startSession,
        stopSession,
        logTrade,
        undoLastTrade,
        clearAllData,
      }}
    >
      {children}
    </TradingContext.Provider>
  );
};
