export type StockId = "stock1" | "stock2" | "stock3" | "stock4";
export type PositionSide = "LONG" | "SHORT";
export type LeverageOption = 1 | 10 | 100 | 1000;
export type OrderQuantityOption = 1 | 10 | 100 | "MAX";
export type Screen = "title" | "game" | "result";
export type GameMode = "short" | "endless";
export type Rank = "S" | "A" | "B" | "C" | "D" | "BANKRUPT";

// 6つの内部相場状態
export type MarketState =
  | "STABLE"
  | "CHAOTIC"
  | "BULL"
  | "BEAR"
  | "RALLY"
  | "CRASH";

export interface StockConfig {
  id: StockId;
  name: string;
  typeLabel: string;
  initialPrice: number;
}

export interface Position {
  shares: number;
  avgPrice: number;
  leverage: number;
}

export interface StockPositions {
  long: Position | null;
  short: Position | null;
}

export interface StockState {
  currentPrice: number;
  previousPrice: number;
  priceHistory: number[];
  positions: StockPositions;
  marketState: MarketState; // 内部ステート（あえてUIには非表示）
}

export interface ActiveNews {
  headline: string;
  target: StockId | "ALL";
  targetState: MarketState; // ニュースによって移行する状態
  remainingDisplayTicks: number; // テロップ表示残時間 (5秒)
}

export interface GameStats {
  mode: GameMode;
  finalEquity: number;
  maxEquity: number;
  tradeCount: number;
  winCount: number;
  bestStockName: string;
  bestStockPnl: number;
  worstStockName: string;
  worstStockPnl: number;
  survivalTicks: number;
  rank: Rank;
}

export interface GameState {
  screen: Screen;
  mode: GameMode;
  tick: number;
  cash: number;
  stocks: Record<StockId, StockState>;
  activeNews: ActiveNews | null;
  isBankrupt: boolean;
  isEnded: boolean;
  stats: GameStats | null;
}

export interface StockConfig {
  id: StockId;
  name: string;
  typeLabel: string;
  initialPrice: number;
  volatilityMult: number; // 銘柄ごとのボラティリティ倍率
}
