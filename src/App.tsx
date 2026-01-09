import React, { useState } from 'react';
import { ScoreCard } from './components/ScoreCard';
import { CompositeScore } from './components/CompositeScore';
import { HistoryChart } from './components/HistoryChart';
import { marketToneApi } from './services/api';
import type { MarketToneScore } from './types';

const liquidityExplanation = `
**Liquidity Score Calculation:**

The liquidity score is computed from multiple components, each contributing +1, -1, or 0:

1. **Baa Corporate Yield Z-Score** (FRED: BAA)
   - Z-score < -2 → +1 (very low yields, easing)
   - Z-score > +2 → -1 (very high yields, tightening)
   - Otherwise → 0
   - *Calculation: (current_value - mean) / std_dev over 252 trading days*

2. **LQD RSI Divergence** (iShares iBoxx $ Investment Grade Corporate Bond ETF)
   - Price down, RSI up → +1 (bullish divergence, easing signal)
   - Price up, RSI down → -1 (bearish divergence, tightening signal)
   - Otherwise → 0
   - *RSI: Relative Strength Index (14-period)*

3. **IEF RSI Divergence** (iShares 7-10 Year Treasury Bond ETF)
   - Same logic as LQD divergence

4. **LQD/IEF RSI Ratio**
   - Ratio > 1 → -1 (corporate bonds outperforming, bearish signal)
   - Ratio < 1 → +1 (treasuries outperforming, bullish signal)
   - Ratio = 1 → 0

5. **Russell 3000 Breadth** (High/Low Ratio)
   - Ratio ≥ 2 → +1 (strong breadth, easing)
   - Ratio ≤ 0.5 → -1 (weak breadth, tightening)
   - Otherwise → 0

**Final Score:** Sum of all component scores
`;

const breadthExplanation = `
**Breadth Score Calculation:**

The breadth score measures market breadth using NYSE 1 Month High/Low data:

1. **NYSE 1 Month High % Total**
   - Percentage >= 60% → +1 (strong breadth, bullish)
   - Percentage between 40-60% → 0 (neutral)
   - Percentage < 40% → 0 (below threshold)
   - *Data: Scraped from Barchart*
   - *Calculation: (NYSE 1 Month Highs / Total NYSE Stocks) × 100*

2. **NYSE 1 Month Low % of Total**
   - Percentage >= 40% → -1 (weak breadth, bearish)
   - Percentage between 40-60% → 0 (neutral)
   - Percentage < 40% → 0 (below threshold)
   - *Data: Scraped from Barchart*
   - *Calculation: (NYSE 1 Month Lows / Total NYSE Stocks) × 100*

**Final Score:** Sum of all component scores

**Interpretation:**
- Positive scores indicate strong market breadth (many stocks making new highs)
- Negative scores indicate weak market breadth (many stocks making new lows)
`;

const sentimentExplanation = `
**Sentiment Score Calculation:**

The sentiment score measures investor sentiment and risk-on vs risk-off behavior:

1. **S&P 500 Z-Score** (based on daily close)
   - Z-score < -2 → +1 (oversold, bullish signal)
   - Z-score > +2 → -1 (overbought, bearish signal)
   - Otherwise → 0
   - *Calculation: (current_SP500 - mean) / std_dev over 252 trading days*
   - *Data: FRED SP500 (S&P 500 Index daily close)*

2. **S&P Put/Call Ratio (10-day MA)**
   - Ratio > 1.1 → +1 (high put/call = bearish sentiment = contrarian bullish)
   - Ratio < 0.85 → -1 (low put/call = bullish sentiment = contrarian bearish)
   - Otherwise → 0
   - *Data: YCharts.com (CBOE SPX Put/Call Ratio)*
   - *Calculation: 10-day moving average of daily Put/Call ratios*

3. **VIX Z-Score** (CBOE Volatility Index)
   - Z-score < -1 → +1 (low volatility, complacency/bullish sentiment)
   - Z-score > +1 → -1 (high volatility, fear/bearish sentiment)
   - Otherwise → 0
   - *Calculation: (current_VIX - mean) / std_dev over 252 trading days*
   - *Data: FRED VIXCLS (VIX Closing Price)*

**Final Score:** Sum of all component scores

**Interpretation:**
- Positive scores indicate bullish sentiment / risk-on behavior
- Negative scores indicate bearish sentiment / risk-off behavior
`;

function App() {
  const [results, setResults] = useState<MarketToneScore | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const handleCalculate = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await marketToneApi.calculateScore();
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to calculate scores');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSnapshot = async () => {
    if (!results) return;

    setSaveStatus(null);
    try {
      const snapshot = {
        date: new Date().toISOString().split('T')[0],
        liquidity: results.liquidity,
        breadth: results.breadth,
        sentiment: results.sentiment,
        composite: results.composite,
        drivers: results.drivers,
      };
      const response = await marketToneApi.saveSnapshot(snapshot);
      setSaveStatus(`Saved snapshot: ${response.path}`);
    } catch (err) {
      setSaveStatus(`Save failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">
          Macro Market Tone Scoring Dashboard
        </h1>

        {/* Calculate Button */}
        <div className="mb-8 flex items-center gap-4">
          <button
            onClick={handleCalculate}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            {loading ? 'Computing macro scores...' : 'Calculate Market Tone'}
          </button>
          
          {results && (
            <button
              onClick={handleSaveSnapshot}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Save Snapshot
            </button>
          )}

          {saveStatus && (
            <div className={`px-4 py-2 rounded ${
              saveStatus.includes('Saved') 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {saveStatus}
            </div>
          )}
        </div>

        {error && (
          <div className="mb-8 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            Calculation failed: {error}
          </div>
        )}

        {!results && !loading && (
          <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded mb-8">
            Click the button above to fetch data and calculate market tone scores.
          </div>
        )}

        {results && (
          <>
            {/* Three Dimension Scores */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <ScoreCard
                title="Liquidity"
                score={results.liquidity}
                drivers={results.drivers.liquidity}
                scoreType="liquidity"
                calculationExplanation={liquidityExplanation}
              />
              <ScoreCard
                title="Breadth"
                score={results.breadth}
                drivers={results.drivers.breadth}
                scoreType="breadth"
                calculationExplanation={breadthExplanation}
              />
              <ScoreCard
                title="Sentiment"
                score={results.sentiment}
                drivers={results.drivers.sentiment}
                scoreType="sentiment"
                calculationExplanation={sentimentExplanation}
              />
            </div>

            {/* Composite Score */}
            <div className="mb-8">
              <CompositeScore score={results.composite} />
            </div>

            {/* History Chart */}
            <div className="mt-8">
              <HistoryChart />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
