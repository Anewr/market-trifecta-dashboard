"""
FastAPI production server for Macro Market Tone Scoring Dashboard.

This version serves the built React static files and handles API requests.
Everything runs in a single process - perfect for production deployment.
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import Dict, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

from scoring.all_scores import compute_market_tone_score, MarketToneScore
from utils.config import SNAPSHOT_DIR
from utils.io import save_snapshot

# ---------------------------------------------------------------------
# Pydantic models for API
# ---------------------------------------------------------------------

class MarketToneScoreResponse(BaseModel):
    liquidity: float
    breadth: float
    sentiment: float
    composite: float
    drivers: Dict[str, Dict]

    @classmethod
    def from_market_tone_score(cls, score: MarketToneScore) -> MarketToneScoreResponse:
        return cls(
            liquidity=score.liquidity,
            breadth=score.breadth,
            sentiment=score.sentiment,
            composite=score.composite,
            drivers=score.drivers,
        )


class SnapshotRequest(BaseModel):
    date: str
    liquidity: float
    breadth: float
    sentiment: float
    composite: float
    drivers: Dict[str, Dict]


class SnapshotResponse(BaseModel):
    date: str
    liquidity: float
    breadth: float
    sentiment: float
    composite: float
    drivers: Dict[str, Dict]


# ---------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------

app = FastAPI(
    title="Macro Market Tone API",
    description="API for calculating and managing macro market tone scores",
    version="1.0.0",
)

# Enable CORS (adjust origins for production)
ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:8000",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8000",
]

# Add production domain here when deploying
# ALLOWED_ORIGINS.append("https://yourdomain.com")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static files from the React build
DIST_DIR = Path(__file__).parent / "dist"

if DIST_DIR.exists():
    # Mount static assets (CSS, JS, images, etc.)
    assets_dir = DIST_DIR / "assets"
    if assets_dir.exists():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")
    
    # Serve index.html for all non-API routes (for React Router if you add it later)
    @app.get("/{full_path:path}")
    async def serve_react_app(full_path: str):
        """
        Serve the React app for all routes except /api routes.
        This allows React Router to handle client-side routing.
        """
        # Don't interfere with API routes
        if full_path.startswith("api") or full_path.startswith("assets"):
            raise HTTPException(status_code=404, detail="Not found")
        
        # Serve index.html for all other routes
        index_file = DIST_DIR / "index.html"
        if index_file.exists():
            return FileResponse(index_file)
        else:
            raise HTTPException(status_code=404, detail="React app not built. Run 'npm run build' first.")


# ---------------------------------------------------------------------
# API Endpoints
# ---------------------------------------------------------------------

@app.get("/")
async def root():
    """Serve React app or API info if not built."""
    if DIST_DIR.exists() and (DIST_DIR / "index.html").exists():
        return FileResponse(DIST_DIR / "index.html")
    return {
        "message": "Macro Market Tone API",
        "version": "1.0.0",
        "note": "Run 'npm run build' to build the React app",
        "api_docs": "/docs"
    }


@app.get("/api/")
async def api_root():
    return {"message": "Macro Market Tone API", "version": "1.0.0"}


@app.get("/api/calculate", response_model=MarketToneScoreResponse)
async def calculate_market_tone():
    """
    Calculate the current market tone score across all dimensions.
    
    Returns:
        MarketToneScoreResponse: The calculated scores for liquidity, breadth, sentiment, and composite
    """
    try:
        result = compute_market_tone_score()
        return MarketToneScoreResponse.from_market_tone_score(result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Calculation failed: {str(e)}")


@app.post("/api/snapshots")
async def create_snapshot(snapshot: SnapshotRequest):
    """
    Save a snapshot of market tone scores.
    
    Args:
        snapshot: The snapshot data to save
        
    Returns:
        dict: Success message and file path
    """
    try:
        payload = {
            "date": snapshot.date,
            "liquidity": snapshot.liquidity,
            "breadth": snapshot.breadth,
            "sentiment": snapshot.sentiment,
            "composite": snapshot.composite,
            "drivers": snapshot.drivers,
        }
        path = save_snapshot(payload)
        return {"message": "Snapshot saved successfully", "path": str(path)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Save failed: {str(e)}")


@app.get("/api/snapshots", response_model=List[SnapshotResponse])
async def get_snapshots():
    """
    Get all saved snapshots.
    
    Returns:
        List[SnapshotResponse]: List of all saved snapshots
    """
    try:
        files = sorted(SNAPSHOT_DIR.glob("*.json"))
        snapshots = []
        
        for f in files:
            with open(f, "r") as fh:
                snap = json.load(fh)
                snapshots.append(SnapshotResponse(**snap))
        
        return snapshots
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load snapshots: {str(e)}")


if __name__ == "__main__":
    import os
    import uvicorn
    
    # Check if React app is built
    if not DIST_DIR.exists():
        print("⚠️  WARNING: React app not built!")
        print("   Run 'npm run build' first to build the frontend.")
        print("   API will still work at /api endpoints, but UI won't be available.\n")
    
    # Get port from environment variable (Render, Heroku, etc.) or default to 8000
    port = int(os.environ.get("PORT", 8000))
    
    # Run the server
    print("🚀 Starting Macro Market Tone Dashboard...")
    print(f"📍 API available at: http://0.0.0.0:{port}/api")
    print(f"🌐 Frontend available at: http://0.0.0.0:{port}")
    print(f"📊 Open your browser to: http://localhost:{port}\n")
    
    uvicorn.run(
        app,
        host="0.0.0.0",  # Allow external connections (required for Render/cloud platforms)
        port=port,  # Use PORT from environment or default to 8000
        log_level="info",
    )
