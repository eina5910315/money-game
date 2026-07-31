import type { Position, StockState } from "../types/game";

export const LOSSCUT_THRESHOLD = 0.2;

export function calcSinglePnl(
  pos: Position | null,
  side: "LONG" | "SHORT",
  currentPrice: number,
): number {
  if (!pos || pos.shares === 0) return 0;
  return side === "LONG"
    ? (currentPrice - pos.avgPrice) * pos.shares
    : (pos.avgPrice - currentPrice) * pos.shares;
}

/**
 * 必要証拠金の計算（レバレッジ1倍は現物扱い）
 */
export function calcRequiredMargin(
  price: number,
  shares: number,
  leverage: number,
): number {
  if (leverage <= 1) return 0; // 1倍は現物扱いのため証拠金拘束なし
  return (price * shares) / leverage;
}

export function calcTotalMetrics(
  cash: number,
  stocks: Record<string, StockState>,
) {
  let totalUnrealizedPnl = 0;
  let totalRequiredMargin = 0;

  Object.values(stocks).forEach((stock) => {
    const { long, short } = stock.positions;
    const price = stock.currentPrice;

    if (long) {
      totalUnrealizedPnl += calcSinglePnl(long, "LONG", price);
      totalRequiredMargin += calcRequiredMargin(
        price,
        long.shares,
        long.leverage,
      );
    }
    if (short) {
      totalUnrealizedPnl += calcSinglePnl(short, "SHORT", price);
      totalRequiredMargin += calcRequiredMargin(
        price,
        short.shares,
        short.leverage,
      );
    }
  });

  const equity = cash + totalUnrealizedPnl;
  const marginLevel =
    totalRequiredMargin > 0 ? equity / totalRequiredMargin : Infinity;

  return {
    equity,
    totalUnrealizedPnl,
    totalRequiredMargin,
    marginLevel,
  };
}

/**
 * 数値をK, M, B, Tなどの単位で省略形にフォーマットします。
 * @param num フォーマットする数値
 * @param digits 小数点以下の桁数 (デフォルトは1)
 * @returns フォーマットされた文字列
 */
export function formatNumber(num: number, digits = 1): string {
  const lookup = [
    { value: 1, symbol: "" },
    { value: 1e3, symbol: "k" },
    { value: 1e6, symbol: "M" },
    { value: 1e9, symbol: "B" },
    { value: 1e12, symbol: "T" },
  ];

  const item = lookup
    .slice()
    .reverse()
    .find((item) => Math.abs(num) >= item.value);

  return item
    ? (num / item.value).toFixed(digits) + item.symbol
    : num.toString();
}
