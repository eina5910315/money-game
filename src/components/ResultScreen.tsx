import React from "react";
import type { GameStats } from "../types/game";

interface ResultScreenProps {
  stats: GameStats;
  onRetry: () => void;
  onGoToTitle: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  stats,
  onRetry,
  onGoToTitle,
}) => {
  const isBankrupt = stats.rank === "BANKRUPT";
  const winRate =
    stats.tradeCount > 0
      ? ((stats.winCount / stats.tradeCount) * 100).toFixed(1)
      : "0.0";

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // SNS シェア機能 (X / Twitter)
  const handleShare = () => {
    const text = isBankrupt
      ? `【1-Tick Trader】破産しました… (生存時間: ${formatTime(stats.survivalTicks)})`
      : `【1-Tick Trader】ランク: ${stats.rank} | 最終純資産: ¥${Math.round(stats.finalEquity).toLocaleString()}`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <div
      style={{
        backgroundColor: "#131722",
        color: "#d1d4dc",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: "20px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          backgroundColor: "#1e222d",
          border: isBankrupt ? "2px solid #ef5350" : "2px solid #2962ff",
          borderRadius: "12px",
          padding: "36px 48px",
          maxWidth: "640px",
          width: "100%",
          boxSizing: "border-box",
          textAlign: "center",
        }}
      >
        {/* ヘッダー演出 */}
        {isBankrupt ? (
          <div>
            <h1
              style={{
                color: "#ef5350",
                fontSize: "3rem",
                margin: "0 0 6px 0",
                letterSpacing: "2px",
              }}
            >
              🚨 BANKRUPT 🚨
            </h1>
            <p style={{ color: "#787b86", marginBottom: "24px" }}>
              証拠金維持率割り込みにより破産しました
            </p>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: "0.9rem", color: "#787b86" }}>
              RESULT RANK
            </div>
            <h1
              style={{
                color: "#ff9800",
                fontSize: "4rem",
                margin: "0 0 6px 0",
              }}
            >
              {stats.rank} ランク
            </h1>
          </div>
        )}

        {/* 成績サマリー */}
        <div
          style={{
            backgroundColor: "#131722",
            borderRadius: "8px",
            padding: "16px 20px",
            textAlign: "left",
            fontSize: "0.9rem",
            display: "flex",
            flexDirection: "column",
            gap: "10px",
            marginBottom: "28px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#787b86" }}>最終純資産:</span>
            <strong
              style={{
                color: stats.finalEquity >= 1000000 ? "#ef5350" : "#26a69a",
                fontSize: "1.1rem",
              }}
            >
              ¥{Math.round(stats.finalEquity).toLocaleString()}
            </strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#787b86" }}>最高到達資産:</span>
            <strong>¥{Math.round(stats.maxEquity).toLocaleString()}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#787b86" }}>プレイ時間 / 生存時間:</span>
            <strong>{formatTime(stats.survivalTicks)}</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#787b86" }}>総取引回数 (勝率):</span>
            <strong>
              {stats.tradeCount} 回 ({winRate}%)
            </strong>
          </div>
          <hr
            style={{
              border: "none",
              borderTop: "1px solid #363c4e",
              margin: "4px 0",
            }}
          />
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#787b86" }}>ベスト銘柄:</span>
            <span style={{ color: "#ef5350", fontWeight: "bold" }}>
              {stats.bestStockName} (+¥
              {Math.round(stats.bestStockPnl).toLocaleString()})
            </span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "#787b86" }}>ワースト銘柄:</span>
            <span style={{ color: "#26a69a", fontWeight: "bold" }}>
              {stats.worstStockName} (¥
              {Math.round(stats.worstStockPnl).toLocaleString()})
            </span>
          </div>
        </div>

        {/* アクションボタン */}
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <button
            onClick={onRetry}
            style={{
              padding: "12px 0",
              backgroundColor: "#2962ff",
              color: "#fff",
              fontSize: "1rem",
              fontWeight: "bold",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            もう一度遊ぶ
          </button>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={onGoToTitle}
              style={{
                flex: 1,
                padding: "10px 0",
                backgroundColor: "#2a2e39",
                color: "#d1d4dc",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
              }}
            >
              タイトルへ戻る
            </button>

            <button
              onClick={handleShare}
              style={{
                flex: 1,
                padding: "10px 0",
                backgroundColor: "#1d9bf0",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              結果を X でシェア
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
