export type TradeDirection = 'CALL' | 'PUT';
export type TradeResult = 'WIN' | 'LOSS' | 'TIE';

export interface Trade {
  id: string;
  sessionId: string;
  tradeNumber: number;
  timestamp: number;
  asset: string;
  payoutPercent: number;
  direction: TradeDirection;
  result: TradeResult;
  tradeAmount: number;
  profitOrLoss: number;
  balanceAfterTrade: number;
  nextTradeAmount: number;
  notes: string;
}

export interface TradingSession {
  id: string;
  startTime: number;
  endTime: number | null;
  startingBalance: number;
  currentBalance: number;
  minTradeAmount: number;
  defaultPayoutPercent: number;
  wins: number;
  losses: number;
  totalTrades: number;
  status: 'ACTIVE' | 'STOPPED_WIN_LIMIT' | 'STOPPED_LOSS_LIMIT' | 'MANUALLY_STOPPED';
  trades: Trade[];
}

export interface AppSettings {
  defaultStartingBalance: number;
  defaultMinTradeAmount: number;
  defaultPayoutPercent: number;
  lossMultiplier: number;
  maxLossesPerSession: number;
  maxWinsPerSession: number;
}
