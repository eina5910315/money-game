import type { StockConfig, StockId } from "../types/game";

// 1. 銘柄設定にボラティリティ倍率を追加
export const STOCK_CONFIGS: Record<StockId, StockConfig> = {
  stock1: {
    id: "stock1",
    name: "グローバル・メガ・ホールディングス",
    typeLabel: "安定",
    initialPrice: 1200,
    volatilityMult: 0.7,
  }, // マイルドな値動き
  stock2: {
    id: "stock2",
    name: "AIフロンティア",
    typeLabel: "成長",
    initialPrice: 3500,
    volatilityMult: 1.2,
  }, // 標準やや高め
  stock3: {
    id: "stock3",
    name: "ドリーム・バイオテック",
    typeLabel: "高ボラ",
    initialPrice: 150,
    volatilityMult: 2.2,
  }, // 激しい乱高下
  stock4: {
    id: "stock4",
    name: "大和ディフェンシブ",
    typeLabel: "特殊",
    initialPrice: 800,
    volatilityMult: 1.0,
  }, // 標準
};
