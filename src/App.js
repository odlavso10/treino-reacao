import React, { useEffect, useRef, useState } from "react";

function ReactionBallApp() {
  const [ballSize, setBallSize] = useState(80);
  const [minDelay, setMinDelay] = useState(600);
  const [maxDelay, setMaxDelay] = useState(1600);
  const [sessionReps, setSessionReps] = useState(30);

  const [running, setRunning] = useState(false);
  const [attempts, setAttempts] = useState([]);
  const [nextSpawnAt, setNextSpawnAt] = useState(null);
  const [ballPos, setBallPos] = useState({ x: 100, y: 100 });
  const [ballVisible, setBallVisible] = useState(false);

  const spawnTimeoutRef = useRef(null);
  const spawnTimeRef = useRef(null);
  const playAreaRef = useRef(null);
  const repCountRef = useRef(0);
  const idRef = useRef(0);

  const randBetween = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  function scheduleNextSpawn() {
    const delay = randBetween(minDelay, maxDelay);
    clearTimeout(spawnTimeoutRef.current);
    spawnTimeoutRef.current = setTimeout(() => spawnBall(), delay);
    const at = Date.now() + delay;
    setNextSpawnAt(at);
  }

  function spawnBall() {
    const el = playAreaRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const padding = 8;
    const maxX = Math.max(0, rect.width - ballSize - padding);
    const maxY = Math.max(0, rect.height - ballSize - padding);

    const x = Math.floor(Math.random() * (maxX + 1)) + padding;
    const y = Math.floor(Math.random() * (maxY + 1)) + padding;
    setBallPos({ x, y });
    setBallVisible(true);
    spawnTimeRef.current = Date.now();
  }

  function hideBall() {
    setBallVisible(false);
    spawnTimeRef.current = null;
  }

  function recordHit() {
    const now = Date.now();
    if (!spawnTimeRef.current) return;
    const reaction = now - spawnTimeRef.current;
    const id = ++idRef.current;
    const entry = { id, reactionMs: reaction, timestamp: now };
    setAttempts((a) => [...a, entry]);
    hideBall();
    repCountRef.current += 1;
    if (repCountRef.current >= sessionReps) {
      setRunning(false);
      clearTimeout(spawnTimeoutRef.current);
      setNextSpawnAt(null);
    } else {
      scheduleNextSpawn();
    }
  }

  function startSession() {
    clearTimeout(spawnTimeoutRef.current);
    repCountRef.current = 0;
    idRef.current = 0;
    setAttempts([]);
    setRunning(true);
    hideBall();
    scheduleNextSpawn();
  }

  function stopSession() {
    setRunning(false);
    clearTimeout(spawnTimeoutRef.current);
    setNextSpawnAt(null);
    hideBall();
  }

  useEffect(() => {
    return () => clearTimeout(spawnTimeoutRef.current);
  }, []);

  const total = attempts.length;
  const best = total ? Math.min(...attempts.map((a) => a.reactionMs)) : null;
  const avg = total
    ? Math.round(
        attempts.reduce((s, a) => s + a.reactionMs, 0) / total
      )
    : null;

  const formatMs = (v) => (v == null ? "--" : `${v} ms`);

  return (
    <div style={{ fontFamily: "Arial, sans-serif", padding: 20 }}>
      <h1>Treino de Reação — Método NEXUS</h1>

      <div style={{ display: "flex", gap: 20 }}>
        <div style={{ flex: 2 }}>
          <div
            ref={playAreaRef}
            style={{
              position: "relative",
              background: "#f0f0f0",
              border: "1px solid #ccc",
              borderRadius: 8,
              height: 400,
              overflow: "hidden",
            }}
          >
            {nextSpawnAt && !ballVisible && (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  top: "50%",
                  transform: "translateY(-50%)",
                  textAlign: "center",
                  color: "#666",
                }}
              >
                Bola vai aparecer em{" "}
                {(
                  Math.max(0, nextSpawnAt - Date.now()) / 1000
                ).toFixed(2)}
                s
              </div>
            )}

            {ballVisible && (
              <button
                onClick={recordHit}
                style={{
                  position: "absolute",
                  left: ballPos.x,
                  top: ballPos.y,
                  width: ballSize,
                  height: ballSize,
                  borderRadius: "50%",
                  border: "none",
                  background:
                    "linear-gradient(135deg, #ff7a7a, #ffb199)",
                  color: "#fff",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                GO
              </button>
            )}
          </div>

          <div style={{ marginTop: 10 }}>
            <strong>Histórico (últimos 20)</strong>
            <div
              style={{
                maxHeight: 200,
                overflowY: "auto",
                border: "1px solid #ccc",
                padding: 8,
                marginTop: 5,
              }}
            >
              {attempts.length === 0 ? (
                <div>Nenhuma tentativa ainda.</div>
              ) : (
                attempts
                  .slice(-20)
                  .reverse()
                  .map((a) => (
                    <div
                      key={a.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        borderBottom: "1px solid #eee",
                        padding: "4px 0",
                      }}
                    >
                      <span>#{a.id}</span>
                      <span>{a.reactionMs} ms</span>
                      <span style={{ fontSize: 12, color: "#999" }}>
                        {new Date(a.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <h3>Configurações</h3>
          <label>
            Tamanho da bola: {ballSize}px
            <br />
            <input
              type="range"
              min={40}
              max={160}
              value={ballSize}
              onChange={(e) => setBallSize(Number(e.target.value))}
            />
          </label>

          <div style={{ marginTop: 10 }}>
            <label>
              Mín. Delay (ms):
              <input
                type="number"
                value={minDelay}
                onChange={(e) =>
                  setMinDelay(Number(e.target.value))
                }
                style={{ width: "100%", marginTop: 4 }}
              />
            </label>

            <label style={{ display: "block", marginTop: 10 }}>
              Máx. Delay (ms):
              <input
                type="number"
                value={maxDelay}
                onChange={(e) =>
                  setMaxDelay(Number(e.target.value))
                }
                style={{ width: "100%", marginTop: 4 }}
              />
            </label>
          </div>

          <label style={{ display: "block", marginTop: 10 }}>
            Reps da sessão:
            <input
              type="number"
              value={sessionReps}
              onChange={(e) =>
                setSessionReps(Number(e.target.value))
              }
              style={{ width: "100%", marginTop: 4 }}
              min={1}
              max={1000}
            />
          </label>

          <div style={{ marginTop: 15 }}>
            <button
              onClick={() =>
                running ? stopSession() : startSession()
              }
              style={{
                padding: "8px 12px",
                borderRadius: 4,
                border: "none",
                background: running ? "#d9534f" : "#5cb85c",
                color: "#fff",
                cursor: "pointer",
                marginRight: 10,
              }}
            >
              {running ? "Parar" : "Iniciar"}
            </button>

            <button
              onClick={() => {
                stopSession();
                setAttempts([]);
                repCountRef.current = 0;
              }}
              style={{
                padding: "8px 12px",
                borderRadius: 4,
                background: "#eee",
                border: "1px solid #ccc",
                cursor: "pointer",
              }}
            >
              Resetar
            </button>
          </div>

          <div style={{ marginTop: 20 }}>
            <strong>Resumo</strong>
            <div>Tentativas: {total}</div>
            <div>Melhor: {formatMs(best)}</div>
            <div>Média: {formatMs(avg)}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReactionBallApp;
