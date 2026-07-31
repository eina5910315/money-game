import React, { useState } from "react";
import type { GameMode } from "../types/game";

interface TitleScreenProps {
  onStartGame: (mode: GameMode) => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({ onStartGame }) => {
  const [selectedMode, setSelectedMode] = useState<GameMode>("short");
  const [showHowToPlay, setShowHowToPlay] = useState(false);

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
        position: "relative",
      }}
    >
      {/* 遊び方モーダル */}
      {showHowToPlay && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.85)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999,
          }}
        >
          <div
            style={{
              backgroundColor: "#1e222d",
              border: "1px solid #363c4e",
              borderRadius: "12px",
              padding: "30px",
              maxWidth: "520px",
              lineHeight: "1.6",
            }}
          >
            <h2 style={{ color: "#2962ff", marginTop: 0 }}>
              📖 遊び方 & ルール
            </h2>
            <ul style={{ paddingLeft: "20px", fontSize: "0.9rem" }}>
              <li>
                株価は <strong>1秒 (1 Tick)</strong> ごとに変動します。
              </li>
              <li>
                右側パネルで 数量 (1〜MAX) と レバレッジ (1x〜1000x) を選び、
                <strong>買・売</strong> を行います。
              </li>
              <li>
                最大1000倍のハイスピード取引のため、逆行すると
                <strong>即時ロスカット (破産)</strong> します。
              </li>
              <li>
                買いと売りは独立してポジション保持・個別決済（両建て）が可能です。
              </li>
              <li>
                画面最下部の <strong>【ニュース速報】</strong>{" "}
                が相場急変の兆候です。見逃さずに取引しましょう！
              </li>
            </ul>
            <button
              onClick={() => setShowHowToPlay(false)}
              style={{
                width: "100%",
                padding: "10px",
                backgroundColor: "#2962ff",
                color: "#fff",
                border: "none",
                borderRadius: "6px",
                fontWeight: "bold",
                cursor: "pointer",
                marginTop: "10px",
              }}
            >
              閉じる
            </button>
          </div>
        </div>
      )}

      {/* メインタイトル表示 */}
      <div style={{ textAlign: "center", maxWidth: "600px" }}>
        <h1
          style={{
            fontSize: "3.2rem",
            color: "#2962ff",
            margin: "0 0 8px 0",
            letterSpacing: "2px",
          }}
        >
          1-Tick Trader
        </h1>
        <p
          style={{ color: "#787b86", fontSize: "1.1rem", marginBottom: "40px" }}
        >
          〜 レバ1000倍の超ハイスピード株式運用 〜
        </p>

        {/* モード選択 */}
        <div style={{ display: "flex", gap: "16px", marginBottom: "30px" }}>
          <button
            onClick={() => setSelectedMode("short")}
            style={{
              flex: 1,
              padding: "20px 10px",
              backgroundColor: selectedMode === "short" ? "#2a2e39" : "#1e222d",
              border:
                selectedMode === "short"
                  ? "2px solid #2962ff"
                  : "1px solid #363c4e",
              borderRadius: "8px",
              color: "#fff",
              cursor: "pointer",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontWeight: "bold",
                fontSize: "1.1rem",
                color: selectedMode === "short" ? "#2962ff" : "#fff",
              }}
            >
              ショートモード
            </div>
            <div
              style={{ fontSize: "0.8rem", color: "#787b86", marginTop: "4px" }}
            >
              制限時間3分 (180秒) のスコアアタック
            </div>
          </button>

          <button
            onClick={() => setSelectedMode("endless")}
            style={{
              flex: 1,
              padding: "20px 10px",
              backgroundColor:
                selectedMode === "endless" ? "#2a2e39" : "#1e222d",
              border:
                selectedMode === "endless"
                  ? "2px solid #ff9800"
                  : "1px solid #363c4e",
              borderRadius: "8px",
              color: "#fff",
              cursor: "pointer",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontWeight: "bold",
                fontSize: "1.1rem",
                color: selectedMode === "endless" ? "#ff9800" : "#fff",
              }}
            >
              エンドレスモード
            </div>
            <div
              style={{ fontSize: "0.8rem", color: "#787b86", marginTop: "4px" }}
            >
              生存限界に挑むサバイバル
            </div>
          </button>
        </div>

        {/* アクションボタン */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <button
            onClick={() => onStartGame(selectedMode)}
            style={{
              padding: "16px 0",
              backgroundColor: "#2962ff",
              color: "#fff",
              fontSize: "1.2rem",
              fontWeight: "bold",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              boxShadow: "0 4px 12px rgba(41, 98, 255, 0.4)",
            }}
          >
            取引開始
          </button>

          <button
            onClick={() => setShowHowToPlay(true)}
            style={{
              padding: "10px 0",
              backgroundColor: "transparent",
              color: "#787b86",
              border: "1px solid #363c4e",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            遊び方 / ルール説明
          </button>
        </div>
      </div>
    </div>
  );
};
