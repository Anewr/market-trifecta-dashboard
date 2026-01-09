"""
FastAPI server for Macro Market Tone Scoring Dashboard.

Exposes the scoring functions as REST API endpoints for the React frontend.
"""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path
from typing import Dict, List

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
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

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------
# API Endpoints
# ---------------------------------------------------------------------

@app.get("/")
async def root():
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
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
