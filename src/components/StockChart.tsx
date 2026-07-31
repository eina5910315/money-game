import React from "react";

interface StockChartProps {
  title: string;
  priceHistory: number[];
  currentPrice: number;
  previousPrice: number;
}

export const StockChart: React.FC<StockChartProps> = ({
  title,
  priceHistory,
  currentPrice,
  previousPrice,
}) => {
  const isUp = currentPrice >= previousPrice;
  const strokeColor = isUp ? "#ef5350" : "#26a69a"; // プラス: 赤 / マイナス: 緑 (FX/株チャート標準)

  // チャートの描画計算 (SVG)
  const minPrice = Math.min(...priceHistory) * 0.995;
  const maxPrice = Math.max(...priceHistory) * 1.005;
  const range = maxPrice - minPrice || 1;

  const width = 300;
  const height = 150;

  const points = priceHistory
    .map((price, index) => {
      const x = (index / Math.max(1, priceHistory.length - 1)) * width;
      const y = height - ((price - minPrice) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <div
      style={{
        backgroundColor: "#1e222d",
        border: "1px solid #363c4e",
        borderRadius: "6px",
        padding: "12px",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      {/* 銘柄ヘッダー */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          marginBottom: "8px",
        }}
      >
        <div>
          <span
            style={{
              fontWeight: "bold",
              fontSize: "1.1rem",
              color: "#d1d4dc",
              marginRight: "8px",
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{ fontSize: "1.2rem", fontWeight: "bold", color: strokeColor }}
        >
          ¥{currentPrice.toLocaleString()}
        </div>
      </div>

      {/* SVG 折れ線チャート */}
      <div
        style={{
          flex: 1,
          width: "100%",
          height: `${height}px`,
          position: "relative",
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
        >
          {/* グリッド線 (背景ガイド) */}
          <line
            x1="0"
            y1={height * 0.25}
            x2={width}
            y2={height * 0.25}
            stroke="#2a2e39"
            strokeDasharray="2"
          />
          <line
            x1="0"
            y1={height * 0.5}
            x2={width}
            y2={height * 0.5}
            stroke="#2a2e39"
            strokeDasharray="2"
          />
          <line
            x1="0"
            y1={height * 0.75}
            x2={width}
            y2={height * 0.75}
            stroke="#2a2e39"
            strokeDasharray="2"
          />

          {/* チャート本体 */}
          <polyline
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            points={points}
          />
        </svg>
      </div>
    </div>
  );
};
