import React, { useState } from "react";
import type {
  StockId,
  OrderQuantityOption,
  PositionSide,
  StockState,
  LeverageOption,
} from "../types/game";
import { calcSinglePnl, formatNumber } from "../utils/calc";

interface OrderPanelProps {
  stockId: StockId;
  configName: string;
  stockState: StockState;
  isBankrupt: boolean;
  onExecuteOrder: (
    stockId: StockId,
    side: PositionSide,
    option: OrderQuantityOption,
    leverage: LeverageOption,
  ) => void;
  onClosePosition: (stockId: StockId, side: PositionSide) => void;
  onCloseAll: (stockId: StockId) => void;
}

export const OrderPanel: React.FC<OrderPanelProps> = ({
  stockId,
  configName,
  stockState,
  isBankrupt,
  onExecuteOrder,
  onClosePosition,
  onCloseAll,
}) => {
  const [selectedQty, setSelectedQty] = useState<OrderQuantityOption>(100);
  const [selectedLeverage, setSelectedLeverage] = useState<LeverageOption>(1);

  const { long, short } = stockState.positions;
  const longPnl = calcSinglePnl(long, "LONG", stockState.currentPrice);
  const shortPnl = calcSinglePnl(short, "SHORT", stockState.currentPrice);

  return (
    <div
      style={{
        backgroundColor: "#1e222d",
        border: "1px solid #363c4e",
        borderRadius: "6px",
        padding: "10px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{ fontWeight: "bold", color: "#d1d4dc", fontSize: "0.95rem" }}
      >
        {configName}
      </div>

      {/* ポジション表示領域 (固定高さを確保して文字なし時も高さキープ) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "6px",
          fontSize: "0.8rem",
        }}
      >
        <div
          style={{
            backgroundColor: "#13231b",
            border: "1px solid #26a69a33",
            padding: "4px 6px",
            borderRadius: "4px",
            minHeight: "36px",
          }}
        >
          <div style={{ color: "#26a69a", fontWeight: "bold" }}>
            買:{" "}
            {long ? `${formatNumber(long.shares).toLocaleString()}株` : "なし"}
          </div>
          <div style={{ color: "#26a69a", fontWeight: "bold" }}>
            {long &&
              `(${formatNumber(Math.round(long.leverage * 100) / 100)}倍)`}
          </div>
          <div
            style={{
              color: longPnl >= 0 ? "#ef5350" : "#26a69a",
              visibility: long ? "visible" : "hidden",
            }}
          >
            益: ¥{formatNumber(Math.round(longPnl)).toLocaleString()}
          </div>
        </div>

        <div
          style={{
            backgroundColor: "#2b1d1f",
            border: "1px solid #ef535033",
            padding: "4px 6px",
            borderRadius: "4px",
            minHeight: "4rem",
          }}
        >
          <div style={{ color: "#ef5350", fontWeight: "bold" }}>
            売:{" "}
            {short
              ? `${formatNumber(short.shares).toLocaleString()}株`
              : "なし"}
          </div>
          <div style={{ color: "#ef5350", fontWeight: "bold" }}>
            {short &&
              `(${formatNumber(Math.round(short.leverage * 100) / 100)}倍)`}
          </div>
          <div
            style={{
              color: shortPnl >= 0 ? "#ef5350" : "#26a69a",
              visibility: short ? "visible" : "hidden",
            }}
          >
            益: ¥{formatNumber(Math.round(shortPnl)).toLocaleString()}
          </div>
        </div>
      </div>

      {/* レバレッジ選択ボタン群（常時表示） */}
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <div style={{ fontSize: "0.7rem", color: "#787b86" }}>
          レバレッジ倍率
        </div>
        <div style={{ display: "flex", gap: "4px" }}>
          {([1, 10, 100, 1000] as LeverageOption[]).map((lev) => (
            <button
              key={lev}
              onClick={() => setSelectedLeverage(lev)}
              style={{
                flex: 1,
                padding: "3px 0",
                fontSize: "0.75rem",
                backgroundColor:
                  selectedLeverage === lev ? "#ff9800" : "#2a2e39",
                color: "#fff",
                border: "none",
                borderRadius: "3px",
                cursor: "pointer",
                fontWeight: selectedLeverage === lev ? "bold" : "normal",
              }}
            >
              {lev}倍
            </button>
          ))}
        </div>
      </div>

      {/* 数量選択ボタン群（常時表示） */}
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <div style={{ fontSize: "0.7rem", color: "#787b86" }}>注文数量</div>
        <div style={{ display: "flex", gap: "4px" }}>
          {([1, 10, 100, "MAX"] as OrderQuantityOption[]).map((qty) => (
            <button
              key={String(qty)}
              onClick={() => setSelectedQty(qty)}
              style={{
                flex: 1,
                padding: "3px 0",
                fontSize: "0.75rem",
                backgroundColor: selectedQty === qty ? "#2962ff" : "#2a2e39",
                color: "#fff",
                border: "none",
                borderRadius: "3px",
                cursor: "pointer",
              }}
            >
              {qty}
            </button>
          ))}
        </div>
      </div>

      {/* 発注アクションボタン（常時表示） */}
      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}
      >
        <button
          onClick={() =>
            onExecuteOrder(stockId, "LONG", selectedQty, selectedLeverage)
          }
          disabled={isBankrupt}
          style={{
            backgroundColor: "#ef5350",
            color: "#fff",
            border: "none",
            padding: "8px",
            borderRadius: "4px",
            fontWeight: "bold",
            cursor: "pointer",
            opacity: isBankrupt ? 0.5 : 1,
          }}
        >
          買 (ロング)
        </button>
        <button
          onClick={() =>
            onExecuteOrder(stockId, "SHORT", selectedQty, selectedLeverage)
          }
          disabled={isBankrupt}
          style={{
            backgroundColor: "#26a69a",
            color: "#fff",
            border: "none",
            padding: "8px",
            borderRadius: "4px",
            fontWeight: "bold",
            cursor: "pointer",
            opacity: isBankrupt ? 0.5 : 1,
          }}
        >
          売 (ショート)
        </button>
      </div>

      {/* 個別決済ボタン（ポジションがない場合も領域を非活性表示で維持しレイアウトシフト防止） */}
      <div style={{ display: "flex", gap: "6px" }}>
        <button
          onClick={() => onClosePosition(stockId, "LONG")}
          disabled={!long || isBankrupt}
          style={{
            flex: 1,
            backgroundColor: "#b23c3a",
            color: "#fff",
            border: "none",
            padding: "4px",
            borderRadius: "3px",
            fontSize: "0.75rem",
            cursor: long && !isBankrupt ? "pointer" : "default",
            opacity: long && !isBankrupt ? 1 : 0.2, // ポジションがない場合は薄く表示
          }}
        >
          買決済
        </button>

        <button
          onClick={() => onClosePosition(stockId, "SHORT")}
          disabled={!short || isBankrupt}
          style={{
            flex: 1,
            backgroundColor: "#1b786f",
            color: "#fff",
            border: "none",
            padding: "4px",
            borderRadius: "3px",
            fontSize: "0.75rem",
            cursor: short && !isBankrupt ? "pointer" : "default",
            opacity: short && !isBankrupt ? 1 : 0.2, // ポジションがない場合は薄く表示
          }}
        >
          売決済
        </button>
      </div>

      {/* 銘柄全決済ボタン（常時配置して不透明度のみ制御） */}
      <button
        onClick={() => onCloseAll(stockId)}
        disabled={(!long && !short) || isBankrupt}
        style={{
          backgroundColor: "#363c4e",
          color: "#d1d4dc",
          border: "none",
          padding: "4px",
          borderRadius: "3px",
          fontSize: "0.75rem",
          cursor: (long || short) && !isBankrupt ? "pointer" : "default",
          opacity: (long || short) && !isBankrupt ? 1 : 0.2,
        }}
      >
        この銘柄を全決済
      </button>
    </div>
  );
};
