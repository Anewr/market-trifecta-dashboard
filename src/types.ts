export interface MarketToneScore {
  liquidity: number;
  breadth: number;
  sentiment: number;
  composite: number;
  drivers: {
    liquidity: Record<string, any>;
    breadth: Record<string, any>;
    sentiment: Record<string, any>;
  };
}

export interface Snapshot {
  date: string;
  liquidity: number;
  breadth: number;
  sentiment: number;
  composite: number;
  drivers: {
    liquidity: Record<string, any>;
    breadth: Record<string, any>;
    sentiment: Record<string, any>;
  };
}
