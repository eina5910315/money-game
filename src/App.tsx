import { useEffect } from "react";
import { useGameEngine } from "./hooks/useGameEngine";
import { calcTotalMetrics } from "./utils/calc";
import type { StockId } from "./types/game";
import { StockChart } from "./components/StockChart";
import { OrderPanel } from "./components/OrderPanel";
import { TitleScreen } from "./components/TitleScreen";
import { ResultScreen } from "./components/ResultScreen";
import { STOCK_CONFIGS } from "./data/stockMaster";

export function App() {
  const {
    gameState,
    startGame,
    goToTitle,
    executeOrder,
    closePosition,
    closeAllPositionsForStock,
    finishGame,
  } = useGameEngine();
  const { equity, marginLevel, totalUnrealizedPnl } = calcTotalMetrics(
    gameState.cash,
    gameState.stocks,
  );

  // 破産時およびゲーム終了時の自動リザルト遷移フック
  useEffect(() => {
    if (
      gameState.screen === "game" &&
      (gameState.isBankrupt || gameState.isEnded)
    ) {
      // 破産モーダル演出を少し見せてから自動でリザルト画面へ遷移（1.5秒後）
      const timer = setTimeout(() => {
        finishGame(equity, gameState.isBankrupt);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [
    gameState.screen,
    gameState.isBankrupt,
    gameState.isEnded,
    equity,
    finishGame,
  ]);

  const formatTime = (seconds: number) => {
    if (gameState.mode === "short") {
      const remaining = Math.max(0, 180 - seconds);
      const mins = Math.floor(remaining / 60);
      const secs = remaining % 60;
      return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    } else {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
  };

  const stockIds = Object.keys(STOCK_CONFIGS) as StockId[];

  // 1. タイトル画面
  if (gameState.screen === "title") {
    return <TitleScreen onStartGame={startGame} />;
  }

  // 2. リザルト画面
  if (gameState.screen === "result" && gameState.stats) {
    return (
      <ResultScreen
        stats={gameState.stats}
        onRetry={() => startGame(gameState.mode)}
        onGoToTitle={goToTitle}
      />
    );
  }

  // 3. メインゲーム画面
  return (
    <div
      style={{
        backgroundColor: "#131722",
        color: "#d1d4dc",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        padding: "12px",
        boxSizing: "border-box",
        position: "relative",
      }}
    >
      {/* 破産演出オーバーレイ */}
      {gameState.isBankrupt && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              backgroundColor: "#1e222d",
              border: "2px solid #ef5350",
              borderRadius: "12px",
              padding: "40px 50px",
              textAlign: "center",
              boxShadow: "0 0 30px rgba(239, 83, 80, 0.4)",
              maxWidth: "480px",
            }}
          >
            <h1
              style={{
                color: "#ef5350",
                fontSize: "2.8rem",
                margin: "0 0 12px 0",
                letterSpacing: "2px",
              }}
            >
              🚨 BANKRUPT 🚨
            </h1>
            <p
              style={{ color: "#d1d4dc", fontSize: "1rem", lineHeight: "1.6" }}
            >
              証拠金維持率割り込みにより
              <br />
              強制ロスカットされました。
            </p>
          </div>
        </div>
      )}

      {/* ヘッダーエリア */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#1e222d",
          border: "1px solid #363c4e",
          borderRadius: "6px",
          padding: "10px 20px",
          marginBottom: "12px",
        }}
      >
        <div
          style={{ fontSize: "1.2rem", fontWeight: "bold", color: "#2962ff" }}
        >
          TIME:{" "}
          <span style={{ color: "#fff" }}>{formatTime(gameState.tick)}</span>
        </div>
        <div style={{ display: "flex", gap: "24px", fontSize: "0.9rem" }}>
          <div>
            純資産:{" "}
            <strong
              style={{ color: equity >= 1000000 ? "#ef5350" : "#26a69a" }}
            >
              ¥{Math.round(equity).toLocaleString()}
            </strong>
          </div>
          <div>
            現金:{" "}
            <strong>¥{Math.round(gameState.cash).toLocaleString()}</strong>
          </div>
          <div>
            評価損益:{" "}
            <strong
              style={{ color: totalUnrealizedPnl >= 0 ? "#ef5350" : "#26a69a" }}
            >
              ¥{Math.round(totalUnrealizedPnl).toLocaleString()}
            </strong>
          </div>
          <div>
            維持率:{" "}
            <strong>
              {marginLevel === Infinity
                ? "-%"
                : `${(marginLevel * 100).toFixed(1)}%`}
            </strong>
          </div>
        </div>
      </header>

      {/* メイングリッド (左: 2x2 チャート / 右: 2x2 注文操作パネル) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 600px",
          gap: "12px",
          flex: 1,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: "12px",
          }}
        >
          {stockIds.map((id) => {
            const cfg = STOCK_CONFIGS[id];
            const stock = gameState.stocks[id];
            return (
              <StockChart
                key={id}
                title={cfg.name}
                priceHistory={stock.priceHistory}
                currentPrice={stock.currentPrice}
                previousPrice={stock.previousPrice}
              />
            );
          })}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gridTemplateRows: "1fr 1fr",
            gap: "12px",
          }}
        >
          {stockIds.map((id) => (
            <OrderPanel
              key={id}
              stockId={id}
              configName={STOCK_CONFIGS[id].name}
              stockState={gameState.stocks[id]}
              isBankrupt={gameState.isBankrupt}
              onExecuteOrder={executeOrder}
              onClosePosition={closePosition}
              onCloseAll={closeAllPositionsForStock}
            />
          ))}
        </div>
      </div>

      {/* ニュース速報エリア (最下部) */}
      <footer
        style={{
          marginTop: "12px",
          backgroundColor: "#1e222d",
          border:
            gameState.activeNews &&
            gameState.activeNews.remainingDisplayTicks > 0
              ? "1px solid #ff9800"
              : "1px solid #363c4e",
          borderRadius: "6px",
          padding: "8px 16px",
          fontSize: "0.85rem",
          whiteSpace: "nowrap",
          overflow: "hidden",
          transition: "border-color 0.3s",
        }}
      >
        <span
          style={{
            color:
              gameState.activeNews &&
              gameState.activeNews.remainingDisplayTicks > 0
                ? "#ff9800"
                : "#787b86",
            fontWeight: "bold",
            marginRight: "8px",
          }}
        >
          【ニュース速報】
        </span>
        <span
          style={{
            color:
              gameState.activeNews &&
              gameState.activeNews.remainingDisplayTicks > 0
                ? "#fff"
                : "#787b86",
            fontWeight:
              gameState.activeNews &&
              gameState.activeNews.remainingDisplayTicks > 0
                ? "bold"
                : "normal",
          }}
        >
          {gameState.activeNews &&
          gameState.activeNews.remainingDisplayTicks > 0
            ? gameState.activeNews.headline
            : "現在のところ主要市場に大きな変動ニュースはありません…"}
        </span>
      </footer>
    </div>
  );
}

export default App;
