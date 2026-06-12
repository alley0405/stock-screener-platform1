
import axios from "axios";
import { useState, useEffect, useRef } from "react";

const COLORS = {
  up: "#22c55e",
  down: "#ef4444",
  neutral: "#94a3b8",
  accent: "#6366f1",
  accentMuted: "#818cf8",
  gold: "#f59e0b",
  surface: "#0f172a",
  panel: "#1e293b",
  border: "#334155",
  text: "#f1f5f9",
  muted: "#94a3b8",
  dim: "#475569",
};

function Sparkline({ data, color, width = 80, height = 32 }) {
  if (!data || data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((v - min) / range) * height;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg width={width} height={height}>
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
      />
    </svg>
  );
}

function Badge({ label }) {
  const map = {
    BUY: { bg: "#14532d", color: "#4ade80" },
    SELL: { bg: "#450a0a", color: "#f87171" },
    HOLD: { bg: "#1e293b", color: "#94a3b8" },
    Bullish: { bg: "#14532d", color: "#4ade80" },
    Bearish: { bg: "#450a0a", color: "#f87171" },
    Overbought: { bg: "#431407", color: "#fb923c" },
    Oversold: { bg: "#1e1b4b", color: "#a5b4fc" },
    Neutral: { bg: "#1e293b", color: "#94a3b8" },
  };

  const s = map[label] || map.Neutral;

  return (
    <span
      style={{
        fontSize: 10,
        fontWeight: 600,
        padding: "4px 8px",
        borderRadius: 5,
        background: s.bg,
        color: s.color,
      }}
    >
      {label}
    </span>
  );
}

function MiniBar({ value, min, max, color }) {
  const pct =
    Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div
        style={{
          flex: 1,
          height: 4,
          background: COLORS.border,
          borderRadius: 2,
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            background: color,
            borderRadius: 2,
          }}
        />
      </div>

      <span
        style={{
          fontSize: 11,
          color: COLORS.muted,
        }}
      >
        {value}
      </span>
    </div>
  );
}

export default function StockScreener() {

  const [stocks, setStocks] = useState([]);

  const [selected, setSelected] = useState(null);

  const [query, setQuery] = useState("");

  const [loading, setLoading] = useState(true);

  const [lastUpdated, setLastUpdated] = useState("");

  const tableRef = useRef(null);

  useEffect(() => {

    const fetchStocks = () => {

      setLoading(true);

      axios
        .get("http://localhost:8080/stocks")

        .then((response) => {

          const formattedStocks =
            response.data.map((stock, index) => ({

              id: index,

              sym:
                stock.symbol ||
                stock.sym ||
                "N/A",

              name:
                stock.name ||
                stock.symbol ||
                "Unknown",

              price: Number(stock.price || 0),

              changeP: Number(
                stock.changeP ||
                stock.change ||
                0
              ),

              change: Number(
                stock.change || 0
              ),

              mktCap: Number(
                stock.mktCap || 0
              ),

              vol: Number(
                stock.vol || 0
              ),

              pe: Number(
                stock.pe || 0
              ),

              eps: Number(
                stock.eps || 0
              ),

              pb: Number(
                stock.pb || 0
              ),

              div: Number(
                stock.div || 0
              ),

              roe: Number(
                stock.roe || 0
              ),

              rsi: Number(
                stock.rsi || 50
              ),

              beta: Number(
                stock.beta || 1
              ),

              sector:
                stock.sector ||
                "NSE",

              signal:
                stock.signal ||
                "HOLD",

              sparkline:
                stock.sparkline ||

                Array.from(
                  { length: 20 },

                  (_, j) =>
                    Number(
                      stock.price || 100
                    ) *
                    (
                      1 +
                      Math.sin(
                        j * 0.5 + index
                      ) *
                        0.03
                    )
                ),
            }));

          setStocks(formattedStocks);

          setLastUpdated(
            new Date().toLocaleTimeString()
          );

          setLoading(false);
        })

        .catch((error) => {

          console.error(
            "Error fetching stocks:",
            error
          );

          setLoading(false);
        });
    };

    fetchStocks();

    const interval =
      setInterval(fetchStocks, 30000);

    return () =>
      clearInterval(interval);

  }, []);

  const filtered = stocks.filter(

    (s) =>

      s.sym
        .toLowerCase()
        .includes(
          query.toLowerCase()
        ) ||

      s.name
        .toLowerCase()
        .includes(
          query.toLowerCase()
        )
  );

  return (
    <div
      style={{
        minHeight: "100vh",

        background: COLORS.surface,

        color: COLORS.text,

        padding: 20,

        fontFamily: "Segoe UI",
      }}
    >
      <h1
        style={{
          marginBottom: 20,

          color:
            COLORS.accentMuted,
        }}
      >
        📈 NSE Real-Time Stock Screener
      </h1>

      {/* DASHBOARD CARDS */}

      <div
        style={{
          display: "grid",

          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",

          gap: 16,

          marginBottom: 25,
        }}
      >
        <div
          style={{
            background:
              COLORS.panel,

            padding: 18,

            borderRadius: 12,

            border:
              `1px solid ${COLORS.border}`,
          }}
        >
          <h3>Total Stocks</h3>

          <h1>{stocks.length}</h1>
        </div>

        <div
          style={{
            background:
              COLORS.panel,

            padding: 18,

            borderRadius: 12,

            border:
              `1px solid ${COLORS.border}`,
          }}
        >
          <h3>BUY Signals</h3>

          <h1>
            {
              stocks.filter(
                (s) =>
                  s.signal ===
                  "BUY"
              ).length
            }
          </h1>
        </div>

        <div
          style={{
            background:
              COLORS.panel,

            padding: 18,

            borderRadius: 12,

            border:
              `1px solid ${COLORS.border}`,
          }}
        >
          <h3>Last Updated</h3>

          <h2>
            {lastUpdated || "--"}
          </h2>
        </div>
      </div>

      {/* SEARCH */}

      <input
        value={query}

        onChange={(e) =>
          setQuery(e.target.value)
        }

        placeholder="Search stock..."

        style={{
          width: "100%",

          marginBottom: 20,

          padding: 12,

          borderRadius: 10,

          border:
            `1px solid ${COLORS.border}`,

          background:
            COLORS.panel,

          color: COLORS.text,
        }}
      />

      {/* LOADING */}

      {loading && (
        <div
          style={{
            marginBottom: 20,

            color: COLORS.gold,
          }}
        >
          Loading live market data...
        </div>
      )}

      {/* TABLE */}

      <div
        style={{
          overflowX: "auto",

          border:
            `1px solid ${COLORS.border}`,

          borderRadius: 12,
        }}
      >
        <table
          ref={tableRef}

          style={{
            width: "100%",

            borderCollapse:
              "collapse",

            background:
              COLORS.panel,
          }}
        >
          <thead>
            <tr>
              {[
                "Symbol",
                "Price",
                "Change %",
                "RSI",
                "Signal",
                "Sector",
                "Trend",
              ].map((h) => (
                <th
                  key={h}

                  style={{
                    padding: 14,

                    borderBottom:
                      `1px solid ${COLORS.border}`,

                    color:
                      COLORS.muted,

                    fontSize: 13,

                    textAlign: "left",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {filtered.map((s) => (

              <tr
                key={s.id}

                onClick={() =>
                  setSelected(s)
                }

                style={{
                  cursor: "pointer",

                  borderBottom:
                    `1px solid ${COLORS.border}`,
                }}
              >
                <td
                  style={{
                    padding: 14,
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                    }}
                  >
                    {s.sym}
                  </div>

                  <div
                    style={{
                      fontSize: 11,

                      color:
                        COLORS.dim,
                    }}
                  >
                    {s.name}
                  </div>
                </td>

                <td
                  style={{
                    padding: 14,
                  }}
                >
                  ₹{s.price.toFixed(2)}
                </td>

                <td
                  style={{
                    padding: 14,

                    color:
                      s.changeP >= 0
                        ? COLORS.up
                        : COLORS.down,
                  }}
                >
                  {s.changeP >= 0
                    ? "+"
                    : ""}

                  {s.changeP.toFixed(2)}%
                </td>

                <td
                  style={{
                    padding: 14,
                  }}
                >
                  <MiniBar
                    value={s.rsi}

                    min={0}

                    max={100}

                    color={
                      s.rsi > 70
                        ? COLORS.down
                        : s.rsi < 30
                        ? COLORS.up
                        : COLORS.accent
                    }
                  />
                </td>

                <td
                  style={{
                    padding: 14,
                  }}
                >
                  <Badge
                    label={s.signal}
                  />
                </td>

                <td
                  style={{
                    padding: 14,
                  }}
                >
                  {s.sector}
                </td>

                <td
                  style={{
                    padding: 14,
                  }}
                >
                  <Sparkline
                    data={s.sparkline}

                    color={
                      s.changeP >= 0
                        ? COLORS.up
                        : COLORS.down
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* STOCK DETAILS */}

      {selected && (

        <div
          style={{
            marginTop: 30,

            background:
              COLORS.panel,

            padding: 20,

            borderRadius: 12,

            border:
              `1px solid ${COLORS.border}`,
          }}
        >
          <h2>
            {selected.sym}
          </h2>

          <p>
            Price:
            ₹{selected.price}
          </p>

          <p>
            Sector:
            {selected.sector}
          </p>

          <p>
            RSI:
            {selected.rsi}
          </p>

          <p>
            P/E Ratio:
            {selected.pe}
          </p>

          <p>
            Beta:
            {selected.beta}
          </p>

          <p>
            Dividend Yield:
            {selected.div}%
          </p>

          <div
            style={{
              marginTop: 20,
            }}
          >
            <Sparkline
              data={
                selected.sparkline
              }

              color={
                selected.changeP >= 0
                  ? COLORS.up
                  : COLORS.down
              }

              width={400}

              height={100}
            />
          </div>
        </div>
      )}
    </div>
  );
}