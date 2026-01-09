# Macro Market Tone Scoring Dashboard - React Frontend

This is the React + Tailwind CSS frontend for the Macro Market Tone Scoring Dashboard. The Python backend has been converted to a FastAPI REST API.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- Python 3.9+ with the backend dependencies installed

### Setup

1. **Install Node dependencies:**
```bash
npm install
```

2. **Install Python dependencies (if not already done):**
```bash
pip install -r requirements.txt
```

3. **Set up environment variables:**
Create a `.env` file in the root directory with:
```
FRED_API_KEY=your_fred_api_key_here
```

### Running the Application

1. **Start the Python API server:**
```bash
python api_server.py
```
The API will run on `http://localhost:8000`

2. **Start the React development server (in a new terminal):**
```bash
npm run dev
```
The React app will run on `http://localhost:3000`

3. **Open your browser:**
Navigate to `http://localhost:3000` to see the dashboard.

## 📁 Project Structure

```
market_trifecta_react/
├── src/
│   ├── components/          # React components
│   │   ├── ScoreCard.tsx     # Individual score display card
│   │   ├── CompositeScore.tsx # Composite score display
│   │   └── HistoryChart.tsx  # Historical data chart
│   ├── services/
│   │   └── api.ts            # API client for backend
│   ├── types.ts              # TypeScript type definitions
│   ├── App.tsx               # Main app component
│   ├── main.tsx              # React entry point
│   └── index.css             # Tailwind CSS imports
├── api_server.py              # FastAPI backend server
├── ingestion/                # Data ingestion (unchanged)
├── scoring/                  # Scoring logic (unchanged)
├── utils/                    # Utilities (unchanged)
└── package.json              # Node.js dependencies
```

## 🎨 Features

- **Modern React UI** with Tailwind CSS styling
- **Responsive design** that works on desktop and mobile
- **Real-time score calculation** via API calls
- **Historical data visualization** using Chart.js
- **Expandable sections** for drivers and calculation explanations
- **Snapshot saving** for point-in-time market states

## 🔧 Development

### Building for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### API Endpoints

The FastAPI server exposes the following endpoints:

- `GET /api/calculate` - Calculate current market tone scores
- `POST /api/snapshots` - Save a snapshot
- `GET /api/snapshots` - Get all saved snapshots

See `api_server.py` for full API documentation.

## 📝 Notes

- The Python backend logic (ingestion, scoring) remains unchanged
- Streamlit UI (`app.py`) is still available but not used by default
- The React frontend communicates with the Python backend via REST API
- CORS is enabled for `localhost:3000` in the API server
