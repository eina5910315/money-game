import { useCallback, useEffect, useRef, useState } from "react";
import { NEWS_MASTER, type NewsItem } from "../data/newsMaster";
import type {
  ActiveNews,
  GameMode,
  GameState,
  GameStats,
  LeverageOption,
  MarketState,
  OrderQuantityOption,
  Position,
  PositionSide,
  Rank,
  StockConfig,
  StockId,
} from "../types/game";
import {
  calcRequiredMargin,
  calcSinglePnl,
  calcTotalMetrics,
  LOSSCUT_THRESHOLD,
} from "../utils/calc";

const INITIAL_CASH = 1_000_000;
const NEWS_INTERVAL_TICKS = 10;
const NEWS_DISPLAY_TICKS = 5;
const SHORT_MODE_TICKS = 180;

// 1. 銘柄設定にボラティリティ倍率を追加
export const STOCK_CONFIGS: Record<StockId, StockConfig> = {
  stock1: {
    id: "stock1",
    name: "株1 (大型株)",
    typeLabel: "安定",
    initialPrice: 1200,
    volatilityMult: 0.7,
  }, // マイルドな値動き
  stock2: {
    id: "stock2",
    name: "株2 (グロース)",
    typeLabel: "成長",
    initialPrice: 3500,
    volatilityMult: 1.2,
  }, // 標準やや高め
  stock3: {
    id: "stock3",
    name: "株3 (仕手株)",
    typeLabel: "高ボラ",
    initialPrice: 150,
    volatilityMult: 2.2,
  }, // 激しい乱高下
  stock4: {
    id: "stock4",
    name: "株4 (逆相関)",
    typeLabel: "特殊",
    initialPrice: 800,
    volatilityMult: 1.0,
  }, // 標準
};

// 6つの内部ステートごとの物理パラメータ (トレンド方向, ボラティリティ)
const STATE_PARAMS: Record<MarketState, { trend: number; volatility: number }> =
  {
    STABLE: { trend: 0.0, volatility: 0.005 }, // 安定
    CHAOTIC: { trend: 0.0, volatility: 0.035 }, // 荒れ相場
    BULL: { trend: 0.012, volatility: 0.01 }, // 上昇トレンド
    BEAR: { trend: -0.012, volatility: 0.01 }, // 下落トレンド
    RALLY: { trend: 0.05, volatility: 0.025 }, // 急騰
    CRASH: { trend: -0.06, volatility: 0.04 }, // 暴落
  };

// 通常時の自然なステート遷移ロジック
function getNextNaturalState(currentState: MarketState): MarketState {
  const rand = Math.random();
  switch (currentState) {
    case "STABLE":
      if (rand < 0.4) return "BULL";
      if (rand < 0.8) return "BEAR";
      return "CHAOTIC";
    case "CHAOTIC":
      if (rand < 0.5) return "STABLE";
      if (rand < 0.75) return "CRASH";
      return "RALLY";
    case "BULL":
      if (rand < 0.6) return "STABLE";
      if (rand < 0.85) return "RALLY";
      return "BEAR";
    case "BEAR":
      if (rand < 0.6) return "STABLE";
      if (rand < 0.85) return "CRASH";
      return "BULL";
    case "RALLY":
      // 急騰後は反落(CRASH)か下落(BEAR)へ行きやすい
      if (rand < 0.5) return "CRASH";
      return "BEAR";
    case "CRASH":
      // 暴落後は反転(RALLY)か上昇(BULL)へ行きやすい
      if (rand < 0.5) return "RALLY";
      return "STABLE";
    default:
      return "STABLE";
  }
}

function pickRandomNews(): NewsItem {
  const totalWeight = NEWS_MASTER.reduce((acc, item) => acc + item.weight, 0);
  let randomVal = Math.random() * totalWeight;

  for (const item of NEWS_MASTER) {
    if (randomVal < item.weight) return item;
    randomVal -= item.weight;
  }
  return NEWS_MASTER[0];
}

function calculateRank(equity: number, isBankrupt: boolean): Rank {
  if (isBankrupt) return "BANKRUPT";
  if (equity >= 10_000_000) return "S";
  if (equity >= 3_000_000) return "A";
  if (equity >= 1_500_000) return "B";
  if (equity >= 1_000_000) return "C";
  return "D";
}

export function useGameEngine() {
  const maxEquityRef = useRef(INITIAL_CASH);
  const tradeCountRef = useRef(0);
  const winCountRef = useRef(0);
  const pnlByStockRef = useRef<Record<StockId, number>>({
    stock1: 0,
    stock2: 0,
    stock3: 0,
    stock4: 0,
  });

  const createInitialStocks = () => {
    const initialStocks: any = {};
    Object.entries(STOCK_CONFIGS).forEach(([id, cfg]) => {
      initialStocks[id] = {
        currentPrice: cfg.initialPrice,
        previousPrice: cfg.initialPrice,
        priceHistory: [cfg.initialPrice],
        positions: { long: null, short: null },
        marketState: "STABLE", // 初期状態はSTABLE
      };
    });
    return initialStocks;
  };

  const [gameState, setGameState] = useState<GameState>({
    screen: "title",
    mode: "short",
    tick: 0,
    cash: INITIAL_CASH,
    stocks: createInitialStocks(),
    activeNews: null,
    isBankrupt: false,
    isEnded: false,
    stats: null,
  });

  const stateRef = useRef(gameState);
  stateRef.current = gameState;

  const startGame = useCallback((mode: GameMode) => {
    maxEquityRef.current = INITIAL_CASH;
    tradeCountRef.current = 0;
    winCountRef.current = 0;
    pnlByStockRef.current = { stock1: 0, stock2: 0, stock3: 0, stock4: 0 };

    setGameState({
      screen: "game",
      mode,
      tick: 0,
      cash: INITIAL_CASH,
      stocks: createInitialStocks(),
      activeNews: null,
      isBankrupt: false,
      isEnded: false,
      stats: null,
    });
  }, []);

  const goToTitle = useCallback(() => {
    setGameState((prev) => ({ ...prev, screen: "title" }));
  }, []);

  const executeOrder = useCallback(
    (
      stockId: StockId,
      side: PositionSide,
      option: OrderQuantityOption,
      leverage: LeverageOption,
    ) => {
      const { cash, stocks, isBankrupt, isEnded } = stateRef.current;
      if (isBankrupt || isEnded) return;

      const stock = stocks[stockId];
      const price = stock.currentPrice;

      let sharesToBuy = 0;
      if (typeof option === "number") {
        sharesToBuy = option;
      } else {
        const marginPerShare = leverage > 1 ? price / leverage : price;
        sharesToBuy = Math.floor(cash / marginPerShare);
      }

      if (sharesToBuy <= 0) return;

      const requiredMargin = calcRequiredMargin(price, sharesToBuy, leverage);
      if (cash < requiredMargin) return;

      setGameState((prev) => {
        const currentStock = prev.stocks[stockId];
        const targetPosKey = side === "LONG" ? "long" : "short";
        const existingPos = currentStock.positions[targetPosKey];

        let newPos: Position;
        if (!existingPos) {
          newPos = { shares: sharesToBuy, avgPrice: price, leverage };
        } else {
          const totalShares = existingPos.shares + sharesToBuy;
          const existingCost = existingPos.avgPrice * existingPos.shares;
          const newOrderCost = price * sharesToBuy;
          const totalCost = existingCost + newOrderCost;
          const newAvgPrice = totalCost / totalShares;

          const oldMarginBase = existingCost / existingPos.leverage;
          const newMarginBase = newOrderCost / leverage;
          const totalMarginBase = oldMarginBase + newMarginBase;

          const effectiveLeverage =
            totalMarginBase > 0 ? totalCost / totalMarginBase : 1;

          newPos = {
            shares: totalShares,
            avgPrice: newAvgPrice,
            leverage: Math.max(1, effectiveLeverage),
          };
        }

        return {
          ...prev,
          cash: prev.cash - requiredMargin,
          stocks: {
            ...prev.stocks,
            [stockId]: {
              ...currentStock,
              positions: {
                ...currentStock.positions,
                [targetPosKey]: newPos,
              },
            },
          },
        };
      });
    },
    [],
  );

  const closePosition = useCallback((stockId: StockId, side: PositionSide) => {
    setGameState((prev) => {
      const stock = prev.stocks[stockId];
      const targetPosKey = side === "LONG" ? "long" : "short";
      const pos = stock.positions[targetPosKey];
      if (!pos) return prev;

      const pnl = calcSinglePnl(pos, side, stock.currentPrice);
      const releasedMargin = calcRequiredMargin(
        stock.currentPrice,
        pos.shares,
        pos.leverage,
      );

      tradeCountRef.current += 1;
      if (pnl > 0) winCountRef.current += 1;
      pnlByStockRef.current[stockId] += pnl;

      return {
        ...prev,
        cash: prev.cash + releasedMargin + pnl,
        stocks: {
          ...prev.stocks,
          [stockId]: {
            ...stock,
            positions: {
              ...stock.positions,
              [targetPosKey]: null,
            },
          },
        },
      };
    });
  }, []);

  const closeAllPositionsForStock = useCallback(
    (stockId: StockId) => {
      closePosition(stockId, "LONG");
      closePosition(stockId, "SHORT");
    },
    [closePosition],
  );

  const finishGame = useCallback((finalEquity: number, isBankrupt: boolean) => {
    let bestStock: StockId = "stock1";
    let worstStock: StockId = "stock1";
    let maxPnl = -Infinity;
    let minPnl = Infinity;

    Object.entries(pnlByStockRef.current).forEach(([id, pnl]) => {
      if (pnl > maxPnl) {
        maxPnl = pnl;
        bestStock = id as StockId;
      }
      if (pnl < minPnl) {
        minPnl = pnl;
        worstStock = id as StockId;
      }
    });

    const stats: GameStats = {
      mode: stateRef.current.mode,
      finalEquity,
      maxEquity: maxEquityRef.current,
      tradeCount: tradeCountRef.current,
      winCount: winCountRef.current,
      bestStockName: STOCK_CONFIGS[bestStock].name,
      bestStockPnl: maxPnl === -Infinity ? 0 : maxPnl,
      worstStockName: STOCK_CONFIGS[worstStock].name,
      worstStockPnl: minPnl === Infinity ? 0 : minPnl,
      survivalTicks: stateRef.current.tick,
      rank: calculateRank(finalEquity, isBankrupt),
    };

    setGameState((prev) => ({
      ...prev,
      screen: "result",
      isEnded: true,
      stats,
    }));
  }, []);

  // --- 1秒ループ（ステートマシン & 株価計算） ---
  useEffect(() => {
    if (gameState.screen !== "game") return;

    const timer = setInterval(() => {
      setGameState((prev) => {
        if (prev.isBankrupt || prev.isEnded) return prev;

        const nextTick = prev.tick + 1;
        const isTimeUp = prev.mode === "short" && nextTick >= SHORT_MODE_TICKS;

        let currentActiveNews: ActiveNews | null = prev.activeNews;
        let newNewsTriggered = false;

        // ニュース発生の抽選
        if (
          !currentActiveNews &&
          nextTick % NEWS_INTERVAL_TICKS === 0 &&
          Math.random() < 0.7
        ) {
          const picked = pickRandomNews();
          currentActiveNews = {
            headline: picked.headline,
            target: picked.target,
            targetState: picked.targetState,
            remainingDisplayTicks: NEWS_DISPLAY_TICKS,
          };
          newNewsTriggered = true;
        } else if (currentActiveNews) {
          const nextDisplay = currentActiveNews.remainingDisplayTicks - 1;
          if (nextDisplay <= 0) {
            currentActiveNews = null;
          } else {
            currentActiveNews = {
              ...currentActiveNews,
              remainingDisplayTicks: nextDisplay,
            };
          }
        }

        const updatedStocks: typeof prev.stocks = { ...prev.stocks };

        Object.entries(STOCK_CONFIGS).forEach(([id, cfg]) => {
          const s = updatedStocks[id as StockId];
          let nextState = s.marketState;

          // A. ニュース発生時のステート書き換え処理
          if (newNewsTriggered && currentActiveNews) {
            if (currentActiveNews.target === "ALL") {
              if (id === "stock4") {
                nextState =
                  currentActiveNews.targetState === "BEAR" ? "BULL" : "BEAR";
              } else {
                nextState = currentActiveNews.targetState;
              }
            } else if (currentActiveNews.target === id) {
              nextState = currentActiveNews.targetState;
            }
          } else {
            // B. 通常時は一定確率 (15%) で自然なステートチェンジ
            if (Math.random() < 0.15) {
              nextState = getNextNaturalState(s.marketState);
            }
          }

          // C. ステートごとの物理パラメータ × 銘柄の倍率で価格更新
          const params = STATE_PARAMS[nextState];
          const effectiveVolatility = params.volatility * cfg.volatilityMult; // cfg をここで活用！
          const randomNoise = (Math.random() - 0.5) * 2 * effectiveVolatility;
          const deltaPercent = params.trend + randomNoise;
          const newPrice = Math.max(
            1,
            Math.round(s.currentPrice * (1 + deltaPercent)),
          );

          updatedStocks[id as StockId] = {
            ...s,
            previousPrice: s.currentPrice,
            currentPrice: newPrice,
            marketState: nextState,
            priceHistory: [...s.priceHistory.slice(-29), newPrice],
          };
        });

        const { equity, totalRequiredMargin, marginLevel } = calcTotalMetrics(
          prev.cash,
          updatedStocks,
        );

        if (equity > maxEquityRef.current) {
          maxEquityRef.current = equity;
        }

        let isBankrupt = false;
        let cash = prev.cash;

        if (
          totalRequiredMargin > 0 &&
          (marginLevel <= LOSSCUT_THRESHOLD || equity <= 0)
        ) {
          isBankrupt = true;
          Object.keys(updatedStocks).forEach((id) => {
            updatedStocks[id as StockId].positions = {
              long: null,
              short: null,
            };
          });
          cash = Math.max(0, equity);
        }

        return {
          ...prev,
          tick: nextTick,
          cash,
          stocks: updatedStocks,
          activeNews: currentActiveNews,
          isBankrupt,
          isEnded: isTimeUp,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState.screen]);

  return {
    gameState,
    startGame,
    goToTitle,
    executeOrder,
    closePosition,
    closeAllPositionsForStock,
    finishGame,
  };
}
