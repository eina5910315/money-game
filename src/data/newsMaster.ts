import type { MarketState, StockId } from "../types/game";
import { STOCK_CONFIGS } from "./stockMaster";

export type NewsTarget = StockId | "ALL";

export interface NewsItem {
  id: string;
  headline: string;
  target: NewsTarget;
  targetState: MarketState; // ニュース発生時に強制切り替えする状態
  weight: number;
}

export const NEWS_MASTER: NewsItem[] = [
  // --- 全体影響型 ---
  {
    id: "all_interest_up",
    headline: "【速報】中央銀行が予想外の緊急利上げを発表！市場全体に売り圧力",
    target: "ALL",
    targetState: "BEAR", // 下落トレンドへ
    weight: 10,
  },
  {
    id: "all_stimulus",
    headline: "【速報】政府が大規模な経済対策を閣議決定！株価一斉急伸",
    target: "ALL",
    targetState: "BULL", // 上昇トレンドへ
    weight: 10,
  },
  {
    id: "all_system_failure",
    headline:
      "【噂】大手取引所でシステム障害が発生か？真偽不明の情報で市場は混乱",
    target: "ALL",
    targetState: "CHAOTIC", // 荒れ相場へ
    weight: 5,
  },

  // --- 個別直撃型 ---
  {
    id: "stock1_earnings",
    headline: `【速報】${STOCK_CONFIGS.stock1.name}が過去最高益を更新！自社株買いも発表`,
    target: "stock1",
    targetState: "BULL",
    weight: 15,
  },
  {
    id: "stock1_loss",
    headline: `【悲報】${STOCK_CONFIGS.stock1.name}、海外事業で巨額損失。先行き不透明感から売り優勢`,
    target: "stock1",
    targetState: "BEAR",
    weight: 15,
  },
  {
    id: "stock2_patent",
    headline: `【速報】${STOCK_CONFIGS.stock2.name}がAI関連の新技術で特許を取得！爆発的買い注文`,
    target: "stock2",
    targetState: "RALLY", // 急騰バブル状態へ
    weight: 15,
  },
  {
    id: "stock2_fraud",
    headline: `【速報】${STOCK_CONFIGS.stock2.name}の主要取引先が破綻！業績懸念で急落`,
    target: "stock2",
    targetState: "CRASH", // 暴落クラッシュへ
    weight: 15,
  },
  {
    id: "stock3_pump",
    headline: `【噂】${STOCK_CONFIGS.stock3.name}に大手SNSで買い煽り発生！仕手筋の介入か？`,
    target: "stock3",
    targetState: "RALLY", // 急騰状態へ
    weight: 20,
  },
  {
    id: "stock3_success",
    headline: `【特報】${STOCK_CONFIGS.stock3.name}、新薬の臨床試験で画期的な結果！株価はストップ高水準に`,
    target: "stock3",
    targetState: "RALLY",
    weight: 10,
  },
  {
    id: "stock3_dump",
    headline: `【速報】${STOCK_CONFIGS.stock3.name}の仕手筋が一斉売り抜け！ナイフのような急降下`,
    target: "stock3",
    targetState: "CRASH", // 暴落状態へ
    weight: 20,
  },
  {
    id: "stock4_hedge",
    headline: `【速報】世界的な地政学リスクが高まり、安全資産（${STOCK_CONFIGS.stock4.name}）へ資金流入`,
    target: "stock4",
    targetState: "BULL",
    weight: 10,
  },
  {
    id: "stock4_risk_off",
    headline: `市場の楽観ムード広がる。安全資産（${STOCK_CONFIGS.stock4.name}）から資金流出`,
    target: "stock4",
    targetState: "BEAR",
    weight: 10,
  },
];
