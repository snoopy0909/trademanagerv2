/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { TradingProvider } from './context/TradingContext';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { ActiveSession } from './pages/ActiveSession';
import { TradeJournal } from './pages/TradeJournal';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';

export default function App() {
  return (
    <TradingProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="session" element={<ActiveSession />} />
            <Route path="journal" element={<TradeJournal />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
    </TradingProvider>
  );
}
