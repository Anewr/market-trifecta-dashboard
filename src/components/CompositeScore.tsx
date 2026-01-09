import React, { useState } from 'react';

interface CompositeScoreProps {
  score: number;
}

const formatScore = (score: number): string => {
  return `${score >= 0 ? '+' : ''}${score.toFixed(2)}`;
};

const interpretComposite = (score: number): string => {
  if (score <= -5) return 'Strongly Bearish';
  if (score <= -2) return 'Bearish';
  if (score < 2) return 'Neutral';
  if (score < 5) return 'Bullish';
  return 'Strongly Bullish';
};

const getScoreColor = (score: number): string => {
  if (score >= 5) return 'text-green-600';
  if (score >= 2) return 'text-green-500';
  if (score <= -5) return 'text-red-600';
  if (score <= -2) return 'text-red-500';
  return 'text-gray-600';
};

const compositeExplanation = `
**Composite Market Tone Score Calculation:**

The composite score is the sum of the three dimension scores:

- **Liquidity Score** (sum of liquidity components)
- **Breadth Score** (sum of breadth components)
- **Sentiment Score** (sum of sentiment components)

**Formula:**
\`\`\`
Composite = Liquidity + Breadth + Sentiment
\`\`\`

**Interpretation:**
- **Positive scores** indicate a supportive/bullish market environment
- **Negative scores** indicate a restrictive/bearish market environment
- Scores range from -7 (most bearish) to +7 (most bullish)

Each dimension score is the sum of its individual component scores (+1, 0, or -1).
The composite provides a single metric summarizing the overall macro market tone
by combining liquidity conditions, breadth, and sentiment.
`;

export const CompositeScore: React.FC<CompositeScoreProps> = ({ score }) => {
  const [showCalculation, setShowCalculation] = useState(false);
  const interpretation = interpretComposite(score);
  const scoreColor = getScoreColor(score);

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
      <h2 className="text-2xl font-bold text-gray-800 mb-4">Composite Market Tone Score</h2>
      
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className={`text-5xl font-bold ${scoreColor}`}>
            {formatScore(score)}
          </div>
          <p className="text-sm text-gray-600 mt-2">Market Tone</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2">
          <p className="text-sm font-semibold text-blue-800">
            {interpretation}
          </p>
        </div>
      </div>

      <div>
        <button
          onClick={() => setShowCalculation(!showCalculation)}
          className="w-full text-left text-sm font-semibold text-gray-700 hover:text-gray-900 flex items-center justify-between py-2"
        >
          <span>How is the Composite Score calculated?</span>
          <span className="text-gray-400">{showCalculation ? '▼' : '▶'}</span>
        </button>
        {showCalculation && (
          <div className="mt-2 bg-gray-50 rounded p-4">
            <div className="text-sm text-gray-700 whitespace-pre-line">
              {compositeExplanation}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
