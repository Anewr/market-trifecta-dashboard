import React, { useState } from 'react';
import type { MarketToneScore } from '../types';

interface ScoreCardProps {
  title: string;
  score: number;
  drivers: Record<string, any>;
  scoreType: 'liquidity' | 'breadth' | 'sentiment';
  calculationExplanation: string;
}

const interpretScore = (score: number, scoreType: string): string => {
  if (scoreType === 'liquidity') {
    if (score <= -1.5) return 'Tightening fast';
    if (score <= -0.5) return 'Tightening';
    if (score < 0.5) return 'Neutral';
    if (score < 1.5) return 'Easing';
    return 'Strong easing';
  }
  
  if (scoreType === 'breadth') {
    if (score <= -1.5) return 'Very weak breadth';
    if (score <= -0.5) return 'Weak breadth';
    if (score < 0.5) return 'Neutral';
    if (score < 1.5) return 'Strong breadth';
    return 'Very strong breadth';
  }
  
  if (scoreType === 'sentiment') {
    if (score <= -1.5) return 'Strongly bearish';
    if (score <= -0.5) return 'Bearish';
    if (score < 0.5) return 'Neutral';
    if (score < 1.5) return 'Bullish';
    return 'Strongly bullish';
  }
  
  return 'Unknown';
};

const formatScore = (score: number): string => {
  return `${score >= 0 ? '+' : ''}${score.toFixed(2)}`;
};

const getScoreColor = (score: number): string => {
  if (score >= 1.5) return 'text-green-600';
  if (score >= 0.5) return 'text-green-500';
  if (score <= -1.5) return 'text-red-600';
  if (score <= -0.5) return 'text-red-500';
  return 'text-gray-600';
};

export const ScoreCard: React.FC<ScoreCardProps> = ({
  title,
  score,
  drivers,
  calculationExplanation,
  scoreType,
}) => {
  const [showDrivers, setShowDrivers] = useState(false);
  const [showCalculation, setShowCalculation] = useState(false);

  const interpretation = interpretScore(score, scoreType);
  const scoreColor = getScoreColor(score);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">{title}</h2>
      
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className={`text-4xl font-bold ${scoreColor}`}>
            {formatScore(score)}
          </div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2">
          <p className="text-sm font-semibold text-blue-800">
            Level: {interpretation}
          </p>
        </div>
      </div>

      {drivers && Object.keys(drivers).length > 0 && (
        <div className="mb-4">
          <button
            onClick={() => setShowDrivers(!showDrivers)}
            className="w-full text-left text-sm font-semibold text-gray-700 hover:text-gray-900 flex items-center justify-between py-2"
          >
            <span>Drivers</span>
            <span className="text-gray-400">{showDrivers ? '▼' : '▶'}</span>
          </button>
          {showDrivers && (
            <div className="mt-2 bg-gray-50 rounded p-3 overflow-auto max-h-64">
              <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                {JSON.stringify(drivers, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      <div>
        <button
          onClick={() => setShowCalculation(!showCalculation)}
          className="w-full text-left text-sm font-semibold text-gray-700 hover:text-gray-900 flex items-center justify-between py-2"
        >
          <span>How is this calculated?</span>
          <span className="text-gray-400">{showCalculation ? '▼' : '▶'}</span>
        </button>
        {showCalculation && (
          <div className="mt-2 bg-gray-50 rounded p-4">
            <div className="text-sm text-gray-700 whitespace-pre-line prose prose-sm max-w-none">
              {calculationExplanation}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
