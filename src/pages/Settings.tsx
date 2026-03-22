import React, { useState } from 'react';
import { useTrading } from '../context/TradingContext';
import { Save, Trash2, AlertTriangle } from 'lucide-react';

export const Settings: React.FC = () => {
  const { settings, updateSettings, clearAllData } = useTrading();
  const [localSettings, setLocalSettings] = useState(settings);
  const [isSaved, setIsSaved] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLocalSettings((prev) => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }));
    setIsSaved(false);
  };

  const handleSave = () => {
    updateSettings(localSettings);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Settings</h1>
        <p className="text-zinc-400 mt-1">Configure your trading rules and session limits.</p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 md:p-8">
        <h2 className="text-xl font-semibold text-white mb-6">Trading Rules</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-400 block">Default Starting Balance ($)</label>
            <input
              type="number"
              name="defaultStartingBalance"
              value={localSettings.defaultStartingBalance}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-400 block">Default Minimum Trade Amount ($)</label>
            <input
              type="number"
              name="defaultMinTradeAmount"
              value={localSettings.defaultMinTradeAmount}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-400 block">Default Payout (%)</label>
            <input
              type="number"
              name="defaultPayoutPercent"
              value={localSettings.defaultPayoutPercent}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-400 block">Loss Multiplier (Martingale)</label>
            <input
              type="number"
              step="0.1"
              name="lossMultiplier"
              value={localSettings.lossMultiplier}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
            />
            <p className="text-xs text-zinc-500">Multiplier applied to previous trade amount after a loss.</p>
          </div>
        </div>

        <hr className="border-zinc-800 my-8" />

        <h2 className="text-xl font-semibold text-white mb-6">Session Limits</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-400 block">Stop Session After (Wins)</label>
            <input
              type="number"
              name="maxWinsPerSession"
              value={localSettings.maxWinsPerSession}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-400 block">Stop Session After (Losses)</label>
            <input
              type="number"
              name="maxLossesPerSession"
              value={localSettings.maxLossesPerSession}
              onChange={handleChange}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 font-mono"
            />
          </div>
        </div>

        <div className="mt-10 flex items-center gap-4">
          <button
            onClick={handleSave}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-emerald-900/20"
          >
            <Save className="w-5 h-5" />
            Save Settings
          </button>
          {isSaved && <span className="text-emerald-500 font-medium">Settings saved!</span>}
        </div>
      </div>

      <div className="bg-red-950/20 border border-red-900/50 rounded-2xl p-6 md:p-8">
        <h2 className="text-xl font-semibold text-red-500 mb-2 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" /> Danger Zone
        </h2>
        <p className="text-zinc-400 mb-6">
          Permanently delete all trading sessions, history, and reset settings to default. This action cannot be undone.
        </p>
        
        {showConfirmClear ? (
          <div className="bg-red-950/40 border border-red-900/50 rounded-xl p-4 flex flex-col sm:flex-row items-center gap-4">
            <p className="text-red-400 font-medium flex-1">Are you absolutely sure? This cannot be undone.</p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowConfirmClear(false)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearAllData();
                  setShowConfirmClear(false);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium transition-colors shadow-lg shadow-red-900/20"
              >
                Yes, Delete Everything
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowConfirmClear(true)}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white px-6 py-3 rounded-xl font-medium transition-colors shadow-lg shadow-red-900/20"
          >
            <Trash2 className="w-5 h-5" />
            Clear All Data
          </button>
        )}
      </div>
    </div>
  );
};
