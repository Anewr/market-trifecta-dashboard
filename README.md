# Macro Market Tone Scoring Dashboard

A comprehensive dashboard for analyzing and scoring macro market conditions across three key dimensions: **Liquidity**, **Breadth**, and **Sentiment**. The system aggregates multiple data sources to produce actionable market tone scores, with a composite score ranging from -7 (most bearish/restrictive) to +7 (most bullish/supportive).

## 🎯 Features

- **Multi-Dimensional Scoring**: Analyzes market conditions across three key dimensions:
  - **Liquidity**: Credit conditions, bond ETF momentum, and market breadth
  - **Breadth**: NYSE participation and strength indicators
  - **Sentiment**: Investor positioning, volatility, and equity valuation
- **Real-Time Data**: Fetches live data from multiple sources:
  - FRED API for economic data (yields, indices, volatility)
  - yfinance for ETF prices
  - Web scraping for market breadth and Put/Call ratios
- **Intelligent Caching**: Caches all API responses and scraped data to minimize API calls and improve performance (24-hour cache TTL)
- **Interactive Dashboard**: Beautiful Streamlit interface with:
  - Real-time score calculations
  - Detailed driver breakdowns for each score
  - Expandable calculation explanations
  - Historical score visualization
- **Historical Tracking**: Save point-in-time snapshots of market conditions for historical analysis
- **Transparent Calculations**: Detailed explanations of how each score component is calculated, with all formulas and thresholds documented

## 📊 Score Interpretation

### Liquidity Score
**Range**: Typically -3 to +3 (theoretical range: -5 to +5)

- **≤ -1.5**: Tightening fast
- **-0.5 to -1.5**: Tightening
- **-0.5 to +0.5**: Neutral
- **+0.5 to +1.5**: Easing
- **≥ +1.5**: Strong easing

**Interpretation**: Measures institutional liquidity conditions through credit spreads, bond ETF momentum, and market breadth. Positive scores indicate supportive liquidity conditions.

### Breadth Score
**Range**: -1 to +1

- **Negative**: Weak market breadth (high percentage of stocks making new lows)
- **0**: Neutral breadth
- **Positive**: Strong market breadth (high percentage of stocks making new highs)

**Interpretation**: Measures market participation and strength. Positive scores indicate broad market participation with many stocks making new highs.

### Sentiment Score
**Range**: -3 to +3

- **≤ -1.5**: Strongly bearish / risk-off
- **-0.5 to -1.5**: Bearish
- **-0.5 to +0.5**: Neutral
- **+0.5 to +1.5**: Bullish
- **≥ +1.5**: Strongly bullish / risk-on

**Interpretation**: Measures investor sentiment through equity valuation (SP500), volatility (VIX), and positioning (Put/Call ratios). Positive scores indicate risk-on behavior and bullish sentiment.

### Composite Score
**Range**: -7 (most bearish/restrictive) to +7 (most bullish/supportive)

- **≤ -5**: Strongly Bearish
- **-2 to -5**: Bearish
- **-2 to +2**: Neutral
- **+2 to +5**: Bullish
- **≥ +5**: Strongly Bullish

**Calculation**: Sum of Liquidity + Breadth + Sentiment scores

**Interpretation**: A single metric summarizing overall macro market tone by combining liquidity conditions, market breadth, and investor sentiment. Useful for gauging the overall risk environment and market regime.

## 🚀 Installation

### Prerequisites
- Python 3.8 or higher
- FRED API key ([Get one here](https://fred.stlouisfed.org/docs/api/api_key.html))

### Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd market_tone
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configure environment variables**
   
   Create a `.env` file in the project root (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```
   
   Then edit `.env` and add your FRED API key:
   ```bash
   FRED_API_KEY=your_fred_api_key_here
   ```
   
   **Get your free FRED API key**: https://fred.stlouisfed.org/docs/api/api_key.html
   
   > ⚠️ **Important**: Never commit your `.env` file to Git! It's already in `.gitignore`.

4. **Run the application**
   ```bash
   streamlit run app.py
   ```

   The dashboard will open in your browser at `http://localhost:8501`

## 📁 Project Structure

```
market_tone/
├── app.py                 # Streamlit dashboard UI
├── requirements.txt       # Python dependencies
├── .env                   # Environment variables (create this - see Setup)
│
├── ingestion/             # Data fetching and scoring modules
│   ├── liquidity.py      # Liquidity data and scoring
│   ├── breadth.py        # Breadth data and scoring (NYSE High/Low)
│   ├── risk.py           # Sentiment/risk data and scoring
│   ├── rates.py          # Rates pressure scoring (not currently used in composite)
│   ├── cftc.py           # CFTC positioning data utilities
│   └── russell_breadth.py # Russell 3000 breadth data (used by liquidity)
│
├── scoring/              # Score orchestration layer
│   ├── all_scores.py     # Composite score calculation
│   ├── liquidity_score.py # Wrapper for liquidity scoring
│   ├── breadth_score.py  # Wrapper for breadth scoring
│   ├── sentiment_score.py # Wrapper for sentiment scoring (uses risk.py)
│   └── rates_score.py    # Wrapper for rates scoring (not currently used)
│
├── utils/                # Utilities and configuration
│   ├── config.py         # Configuration, SSL setup, API keys
│   ├── cache.py          # Caching logic for API calls
│   └── io.py             # File I/O operations (snapshots, etc.)
│
└── data/                 # Data storage (auto-created)
    ├── raw/              # Cached raw data
    │   ├── fred/         # FRED API data (BAA, SP500, VIX, etc.)
    │   ├── etf/          # ETF price data (LQD, IEF)
    │   ├── nyse_breadth/ # NYSE High/Low scraped data
    │   ├── russell_breadth/ # Russell 3000 breadth data
    │   ├── put_call_ratio/  # Put/Call ratio data and history
    │   └── cftc/         # CFTC positioning data
    └── snapshots/        # Historical snapshots (JSON files)
```

## 📈 How Scores Are Calculated

All scores are calculated by summing individual component scores (each component contributes +1, -1, or 0).

### Liquidity Score Components

The liquidity score measures institutional liquidity conditions and credit market dynamics.

1. **Baa Corporate Yield Z-Score** (FRED: BAA)
   - Calculates z-score over 252 trading days (1 year)
   - Z-score < -2 → +1 (very low yields relative to history, easing conditions)
   - Z-score > +2 → -1 (very high yields relative to history, tightening conditions)
   - Otherwise → 0
   - *Formula: (current_value - mean) / std_dev over 252 trading days*

2. **LQD RSI Divergence** (iShares iBoxx $ Investment Grade Corporate Bond ETF)
   - Calculates 14-period RSI and compares 20-day price trend vs RSI trend
   - Price down, RSI up → +1 (bullish divergence, easing signal)
   - Price up, RSI down → -1 (bearish divergence, tightening signal)
   - No divergence → 0
   - *Divergence value calculated as: RSI change - normalized price change*

3. **IEF RSI Divergence** (iShares 7-10 Year Treasury Bond ETF)
   - Same calculation logic as LQD divergence
   - Measures treasury bond momentum relative to RSI

4. **LQD/IEF RSI Ratio**
   - Ratio = LQD RSI / IEF RSI (current values)
   - Ratio > 1 → -1 (corporate bonds outperforming, bearish liquidity signal)
   - Ratio < 1 → +1 (treasuries outperforming, bullish liquidity signal)
   - Ratio = 1 → 0

5. **Russell 3000 Breadth** (High/Low Ratio from Barchart)
   - Calculates ratio: (Highs % / Lows %)
   - Ratio ≥ 2 → +1 (strong breadth, many stocks making new highs)
   - Ratio ≤ 0.5 → -1 (weak breadth, many stocks making new lows)
   - Otherwise → 0

**Final Score**: Sum of all 5 component scores (range: -5 to +5, though typically -3 to +3)

**Additional Context**: ANFCI (Adjusted National Financial Conditions Index) is also tracked but not directly scored - it provides contextual information about overall financial conditions.

### Breadth Score Components

The breadth score measures market participation and strength across NYSE-listed stocks.

1. **NYSE 1 Month High % Total**
   - Calculates: (NYSE 1 Month Highs / Total NYSE Stocks) × 100
   - Percentage >= 60% → +1 (strong breadth, bullish)
   - Percentage between 40-60% → 0 (neutral)
   - Percentage < 40% → 0 (below threshold)
   - *Data: Scraped from Barchart NYSE Highs page*

2. **NYSE 1 Month Low % of Total**
   - Calculates: (NYSE 1 Month Lows / Total NYSE Stocks) × 100
   - Percentage >= 60% → -1 (very weak breadth, bearish)
   - Percentage between 40-60% → 0 (neutral)
   - Percentage < 40% → 0 (below threshold, not concerning)
   - *Data: Scraped from Barchart NYSE Lows page*

**Final Score**: Sum of both component scores (range: -1 to +1)

**Note**: If total NYSE stock count cannot be scraped, an estimate is used (typically max(highs + lows, 2000)).

### Sentiment Score Components

The sentiment score measures investor sentiment, positioning, and risk-on vs risk-off behavior.

1. **S&P 500 Z-Score** (FRED: SP500 daily close)
   - Calculates z-score over 252 trading days (1 year)
   - Z-score < -2 → +1 (oversold, contrarian bullish signal)
   - Z-score > +2 → -1 (overbought, contrarian bearish signal)
   - Otherwise → 0
   - *Formula: (current_SP500 - mean) / std_dev over 252 trading days*

2. **VIX Z-Score** (FRED: VIXCLS - CBOE Volatility Index)
   - Calculates z-score using default lookback (252 days)
   - Z-score < -1 → +1 (low volatility, complacency/risk-on sentiment)
   - Z-score > +1 → -1 (high volatility, fear/risk-off sentiment)
   - Otherwise → 0

3. **S&P Put/Call Ratio (10-day MA)** (YCharts.com - CBOE SPX Put/Call Ratio)
   - Maintains a rolling history of daily Put/Call ratios
   - Calculates 10-day moving average of the ratio
   - Ratio > 1.1 → +1 (high put/call = bearish sentiment = contrarian bullish signal)
   - Ratio < 0.85 → -1 (low put/call = bullish sentiment = contrarian bearish signal)
   - Otherwise → 0
   - *Data: Scraped from YCharts.com, cached locally with history*

**Final Score**: Sum of all 3 component scores (range: -3 to +3)

### Composite Score Calculation

The composite market tone score combines all three dimensions:

```
Composite Score = Liquidity Score + Breadth Score + Sentiment Score
```

**Range**: -7 (most bearish/restrictive) to +7 (most bullish/supportive)

- Each dimension score is the sum of its individual component scores
- The composite provides a single metric summarizing overall macro market tone
- Scores are clipped to the -7 to +7 range (though theoretical maximums are rarely reached)

## 🔌 Data Sources

- **FRED (Federal Reserve Economic Data)**: 
  - BAA (Baa Corporate Bond Yields)
  - SP500 (S&P 500 Index daily close)
  - VIXCLS (CBOE Volatility Index closing price)
  - ANFCI (Adjusted National Financial Conditions Index) - contextual only
  - EFFR, DGS10, DGS2 (for rates module, not currently used in composite)
  
- **yfinance**: 
  - LQD (iShares iBoxx $ Investment Grade Corporate Bond ETF)
  - IEF (iShares 7-10 Year Treasury Bond ETF)
  
- **Barchart** (web scraping):
  - NYSE 1 Month High/Low counts
  - Russell 3000 breadth data (highs/lows percentages)
  
- **YCharts.com** (web scraping):
  - CBOE SPX Put/Call Ratio
  
- **CFTC**: 
  - Commitment of Traders positioning data (utilities exist but not actively used in scoring)

## ⚙️ Configuration

### Environment Variables

#### Local Development

Create a `.env` file in the project root:
```bash
FRED_API_KEY=your_api_key_here
```

The `.env` file is automatically ignored by Git (see `.gitignore`), so your API key will never be committed.

#### Streamlit Cloud Deployment

If deploying to Streamlit Cloud:

1. Go to your app's settings in Streamlit Cloud
2. Navigate to **Secrets**
3. Add your API key:
   ```toml
   FRED_API_KEY = "your_api_key_here"
   ```

The application will automatically check Streamlit secrets first, then fall back to environment variables.

### SSL Certificates (macOS)

If you encounter SSL certificate errors on macOS, the application automatically handles this. For production use, you can install certificates properly:

```bash
/Applications/Python\ 3.13/Install\ Certificates.command
```

## 📝 Usage

1. **Start the dashboard**
   ```bash
   streamlit run app.py
   ```
   The dashboard will open in your browser at `http://localhost:8501`

2. **Calculate scores**: Click the "Calculate Market Tone" button to fetch the latest data and compute all scores
   - The system will fetch data from all sources (FRED, yfinance, web scraping)
   - Cached data (less than 24 hours old) will be used when available to speed up calculations

3. **View scores**: The dashboard displays:
   - **Three dimension scores**: Liquidity, Breadth, and Sentiment (each with interpretation)
   - **Composite score**: Overall market tone metric

4. **Explore details**: 
   - Click **"Drivers"** expander to see the underlying data values used in calculations
   - Click **"How is this calculated?"** expander to see detailed methodology for each score

5. **Save snapshots**: Use the **"Save Snapshot"** button in the sidebar to capture point-in-time market states
   - Snapshots are saved as JSON files in `data/snapshots/`
   - Useful for tracking changes over time and backtesting

6. **View history**: Historical liquidity scores are displayed in a chart at the bottom
   - Shows saved snapshots over time
   - Helps identify trends and regime changes

## 🛠️ Development

### Adding New Data Sources

1. Create a new fetcher function in the appropriate `ingestion/` module
2. Follow the caching pattern using `utils.cache`
3. Integrate into the scoring logic

### Modifying Score Calculations

- Edit the scoring functions in:
  - `ingestion/liquidity.py` - for liquidity components
  - `ingestion/breadth.py` - for breadth components
  - `ingestion/risk.py` - for sentiment components
- Update the explanation text in `app.py` (in `_get_*_calculation_explanation()` functions) if calculation logic changes
- The scoring layer (`scoring/*.py`) provides thin wrappers - actual logic is in `ingestion/`

## 📦 Dependencies

### Core Dependencies
- **streamlit** (≥1.32, <2.0): Web dashboard framework
- **pandas** (≥2.1, <3.0): Data manipulation and analysis
- **numpy** (≥1.26, <2.0): Numerical computations
- **plotly** (≥5.18, <6.0): Interactive charts and visualizations

### Data Sources
- **fredapi** (≥0.5, <1.0): FRED API client for economic data
- **yfinance** (≥0.2, <1.0): Yahoo Finance API for ETF prices
- **requests** (≥2.31, <3.0): HTTP library for web scraping
- **beautifulsoup4** (≥4.12, <5.0): HTML parsing for web scraping

### Utilities
- **python-dotenv** (≥1.0.0): Environment variable management
- **python-dateutil** (≥2.9, <3.0): Date/time handling
- **pyyaml** (≥6.0, <7.0): YAML file parsing
- **certifi**: SSL certificate bundle (typically installed as transitive dependency, but may be needed for SSL certificate handling)

See `requirements.txt` for the complete list with exact version constraints.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Federal Reserve Economic Data (FRED) for economic data
- CFTC for positioning data
- Barchart for market breadth data

---

**Note**: This tool is for informational purposes only and should not be used as the sole basis for investment decisions.


