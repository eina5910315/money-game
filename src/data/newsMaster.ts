import type { MarketState, StockId } from "../types/game";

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

  // --- 個別直撃型 ---
  {
    id: "stock1_earnings",
    headline: "【速報】株1が過去最高益を更新！自社株買いも発表",
    target: "stock1",
    targetState: "BULL",
    weight: 15,
  },
  {
    id: "stock2_patent",
    headline: "【速報】株2がAI関連の新技術で特許を取得！爆発的買い注文",
    target: "stock2",
    targetState: "RALLY", // 急騰バブル状態へ
    weight: 15,
  },
  {
    id: "stock2_fraud",
    headline: "【速報】株2の主要取引先が破綻！業績懸念で急落",
    target: "stock2",
    targetState: "CRASH", // 暴落クラッシュへ
    weight: 15,
  },
  {
    id: "stock3_pump",
    headline: "【噂】株3に大手SNSで買い煽り発生！仕手筋の介入か？",
    target: "stock3",
    targetState: "RALLY", // 急騰状態へ
    weight: 20,
  },
  {
    id: "stock3_dump",
    headline: "【速報】株3の仕手筋が一斉売り抜け！ナイフのような急降下",
    target: "stock3",
    targetState: "CRASH", // 暴落状態へ
    weight: 20,
  },
  {
    id: "stock4_hedge",
    headline: "【速報】世界的な地政学リスクが高まり、安全資産（株4）へ資金流入",
    target: "stock4",
    targetState: "BULL",
    weight: 10,
  },
];
