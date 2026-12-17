import React, { useEffect, useState } from "react";
import "./style.css";

const games = [
  { id: "seven", name: "7 Up Down", icon: "🎲", tag: "POPULAR" },
  { id: "wingo", name: "Wingo", icon: "🎯", tag: "LIVE" },
  { id: "dragon", name: "Dragon Tiger", icon: "🐉", tag: "LIVE" },
  { id: "mines", name: "Mines", icon: "💣", tag: "LIVE" },
  { id: "chicken", name: "Chicken Road", icon: "🐔", tag: "LIVE" },
  { id: "color", name: "Color Prediction", icon: "🎨", tag: "LIVE" },
  { id: "vortex", name: "Vortex", icon: "🌀", tag: "LIVE" },
  { id: "bigsmall", name: "Big Small", icon: "📊", tag: "LIVE" },
  { id: "match", name: "Color Match", icon: "🌈", tag: "LIVE" }
];

function BetBox({ bet, setBet, disabled }) {
  return (
    <>
      <h3>Select your virtual bet</h3>
      <div className="bet-options">
        {[50, 100, 250, 500, 1000, 2000, 5000].map((a) => (
          <button key={a} className={bet === a ? "bet-active" : ""} onClick={() => setBet(a)} disabled={disabled}>
            {a}
          </button>
        ))}
      </div>
      <input className="bet-input" type="number" min="10" max="5000" value={bet} onChange={(e) => setBet(Number(e.target.value) || 0)} disabled={disabled} />
    </>
  );
}

function SevenGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [dice, setDice] = useState([1, 1]);
  const [pick, setPick] = useState("7up");
  const [msg, setMsg] = useState("7 Up / 7 Down / 7 chuno");
  function play() {
    if (bet > coins) return setMsg("coins kam hain!");
    const a = Math.floor(Math.random() * 6) + 1;
    const b = Math.floor(Math.random() * 6) + 1;
    const total = a + b;
    setDice([a, b]);
    let won = (pick === "7up" && total > 7) || (pick === "7down" && total < 7) || (pick === "7" && total === 7);
    if (won) {
      let w = pick === "7" ? bet * 4 : bet;
      setCoins((c) => c + w);
      setMsg(`🎉 WON! ${a} + ${b} = ${total} +${w}`);
    } else {
      setCoins((c) => c - bet);
      setMsg(`😔 LOST! ${a} + ${b} = ${total} -${bet}`);
    }
    addHistory({ id: Date.now(), choice: "7UP-" + pick, won, profit: bet, amount: bet });
  }
  return (
    <div>
      <div className="dice-area"><div className="die">{dice[0]}</div><div className="plus">+</div><div className="die">{dice[1]}</div></div>
      <p className="game-message">{msg}</p>
      <div className="choices">
        {["7down", "7", "7up"].map((p) => (
          <button key={p} className={pick === p ? "active" : ""} onClick={() => setPick(p)}><b>{p.toUpperCase()}</b></button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>PLAY 🎲</button>
    </div>
  );
}

function WingoGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [num, setNum] = useState("?");
  const [pick, setPick] = useState("red");
  const [msg, setMsg] = useState("Pick Green / Violet / Red / Number / Big / Small");
  const [multi, setMulti] = useState(1);
  const [timeLeft, setTimeLeft] = useState(30);
  const [period, setPeriod] = useState("202612100001");

  useEffect(() => {
    const t = setInterval(() => setTimeLeft((s) => (s <= 1 ? 30 : s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  function play() {
    if (bet * multi > coins) return setMsg("coins kam hain!");
    const n = Math.floor(Math.random() * 10);
    setNum(n);
    let color = n === 0 ? "red-violet" : n === 5 ? "green-violet" : n % 2 === 0 ? "red" : "green";
    let bs = n >= 5 ? "Big" : "Small";
    let won = pick === color || pick === String(n) || pick === bs;
    if (pick === "red" && color === "red-violet") won = true;
    if (pick === "green" && color === "green-violet") won = true;
    if (won) {
      const win = bet * multi * 2;
      setCoins((c) => c + win);
      setMsg(`👑 WON! Number ${n} • ${bs} • ${color} +${win}`);
    } else {
      setCoins((c) => c - bet * multi);
      setMsg(`😔 LOST! Number ${n} • ${bs} • ${color} -${bet * multi}`);
    }
    addHistory({ id: Date.now(), choice: "WINGO-" + pick, won, profit: bet * multi * 2, amount: bet * multi });
    setPeriod((p) => String(Number(p) + 1));
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0b1324", padding: 12, borderRadius: 12 }}>
        <div style={{ textAlign: "left" }}>
          <small style={{ color: "#f6c64c", fontWeight: 800 }}>TIME REMAINING - WIN GO 1Min</small>
          <h2>00:{String(timeLeft).padStart(2, "0")}</h2>
          <p style={{ color: "#aaa", fontSize: 12 }}>Period: {period}</p>
        </div>
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg,#f5d67b,#d4af37)", color: "#000", display: "grid", placeItems: "center", fontSize: 28, fontWeight: 900 }}>{num}</div>
      </div>
      <p className="game-message">{msg}</p>
      <div className="choices">
        <button className={pick === "green" ? "active" : ""} onClick={() => setPick("green")}><b>Green</b></button>
        <button className={pick === "violet" ? "active" : ""} onClick={() => setPick("violet")}><b>Violet</b></button>
        <button className={pick === "red" ? "active" : ""} onClick={() => setPick("red")}><b>Red</b></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6, marginTop: 10 }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} onClick={() => setPick(String(n))} style={{ padding: 12, borderRadius: "50%", border: pick === String(n) ? "3px solid #f6c64c" : "2px solid #35435c", background: pick === String(n) ? "#f6c64c" : "#1c2940", color: pick === String(n) ? "#000" : "#fff", fontWeight: 800 }}>{n}</button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap", justifyContent: "center" }}>
        {[1, 5, 10, 20, 50, 100].map((m) => (
          <button key={m} onClick={() => setMulti(m)} style={{ background: multi === m ? "#f6c64c" : "#1c2940", color: multi === m ? "#000" : "#fff", border: "1px solid #35435c", padding: "8px 12px", borderRadius: 20, fontWeight: 800 }}>X{m}</button>
        ))}
      </div>
      <div className="choices" style={{ marginTop: 10 }}>
        <button className={pick === "Big" ? "active" : ""} onClick={() => setPick("Big")}><b>Big</b></button>
        <button className={pick === "Small" ? "active" : ""} onClick={() => setPick("Small")}><b>Small</b></button>
      </div>
      <p style={{ fontSize: 13, marginTop: 8, color: "#aab7ce" }}>Pick: {pick} | Bet: {bet} | Multi: X{multi} | Total: {bet * multi}</p>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>PLAY WIN GO 👑</button>
    </div>
  );
}

function DragonGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [d, setD] = useState("?");
  const [t, setT] = useState("?");
  const [pick, setPick] = useState("dragon");
  const [msg, setMsg] = useState("Dragon ya Tiger chuno");
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    const a = Math.floor(Math.random() * 13) + 1;
    const b = Math.floor(Math.random() * 13) + 1;
    setD(a); setT(b);
    let won = (pick === "dragon" && a > b) || (pick === "tiger" && b > a) || (pick === "tie" && a === b);
    if (won) {
      let w = pick === "tie" ? bet * 4 : bet;
      setCoins((c) => c + w);
      setMsg(`🎉 WON! Dragon ${a} - Tiger ${b} +${w}`);
    } else {
      setCoins((c) => c - bet);
      setMsg(`😔 LOST! Dragon ${a} - Tiger ${b} -${bet}`);
    }
    addHistory({ id: Date.now(), choice: "DRAGON-" + pick, won, profit: bet, amount: bet });
  }
  return (
    <div>
      <div className="dice-area"><div className="die">{d}</div><div className="plus">VS</div><div className="die">{t}</div></div>
      <p className="game-message">{msg}</p>
      <div className="choices">
        {["dragon", "tiger", "tie"].map((p) => (
          <button key={p} className={pick === p ? "active" : ""} onClick={() => setPick(p)}><b>{p.toUpperCase()}</b></button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>PLAY 🐉</button>
    </div>
  );
}

function MinesGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [grid, setGrid] = useState(Array(25).fill("hidden"));
  const [mines, setMines] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [auto, setAuto] = useState(false);
  const [opened, setOpened] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [msg, setMsg] = useState("Mines Pro - Auto Play dabao, line wise khulega");
  const [mineCount, setMineCount] = useState(3);
  const [dead, setDead] = useState(false);

  function calcMulti(open) {
    if (open === 0) return 1;
    return Math.round((1 + open * 0.35 + open * open * 0.02) * 100) / 100;
  }
  function startGame() {
    if (bet > coins) return setMsg("Coins kam hain!");
    let m = [];
    while (m.length < mineCount) {
      let r = Math.floor(Math.random() * 25);
      if (!m.includes(r)) m.push(r);
    }
    setMines(m);
    setGrid(Array(25).fill("hidden"));
    setOpened(0); setMultiplier(1); setDead(false); setPlaying(true); setAuto(false);
    setCoins((c) => c - bet);
    setMsg(`Game shuru! ${mineCount} Bomb chhupe hai!`);
  }
  function openCell(idx) {
    if (!playing || dead) return;
    if (grid[idx] !== "hidden") return;
    let newGrid = [...grid];
    if (mines.includes(idx)) {
      mines.forEach((mi) => { newGrid[mi] = "mine"; });
      setGrid(newGrid);
      setDead(true); setPlaying(false); setAuto(false);
      setMsg("💥 GAME OVER! Bomb fat gaya!");
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      addHistory({ id: Date.now(), choice: "MINES-BOMB", won: false, profit: 0, amount: bet });
    } else {
      newGrid[idx] = "safe";
      setGrid(newGrid);
      let no = opened + 1;
      setOpened(no);
      setMultiplier(calcMulti(no));
      setMsg(`✅ Safe! ${no} khul gaye - Ab ${calcMulti(no)}x hai`);
    }
  }
  useEffect(() => {
    if (!auto || !playing || dead) return;
    const t = setInterval(() => {
      let nextIdx = grid.findIndex((g) => g === "hidden");
      if (nextIdx === -1) { clearInterval(t); setAuto(false); return; }
      openCell(nextIdx);
    }, 700);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [auto, grid, playing]);

  function cashout() {
    if (!playing) return;
    let win = Math.floor(bet * multiplier);
    setCoins((c) => c + win);
    setMsg(`🎉 CASHOUT! +${win} Coins (${multiplier}x)`);
    addHistory({ id: Date.now(), choice: "MINES-CASHOUT", won: true, profit: win, amount: bet });
    setPlaying(false); setAuto(false);
  }
  function reset() {
    setOpened(0); setDead(false); setPlaying(false); setAuto(false);
    setGrid(Array(25).fill("hidden")); setMultiplier(1);
    setMsg("Naya game - Play dabao");
  }
  return (
    <div>
      <p className="game-message">{msg}</p>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <div style={{ flex: 1, background: "#0b1324", padding: 10, borderRadius: 10 }}>
          <small style={{ color: "#aaa" }}>Bet: {bet}</small>
          <div style={{ display: "flex", gap: 6, marginTop: 4, justifyContent: "center" }}>
            <button onClick={() => !playing && setBet(Math.max(10, bet - 10))} style={{ background: "#1c2940", color: "#fff", border: "1px solid #35435c", padding: "6px 12px", borderRadius: 8 }}>−</button>
            <button onClick={() => !playing && setBet(bet + 10)} style={{ background: "#1c2940", color: "#fff", border: "1px solid #35435c", padding: "6px 12px", borderRadius: 8 }}>+</button>
          </div>
        </div>
        <div style={{ flex: 1, background: "#0b1324", padding: 10, borderRadius: 10 }}>
          <small style={{ color: "#aaa" }}>Mines</small>
          <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
            {[1, 3, 5, 10].map((n) => (
              <button key={n} onClick={() => !playing && setMineCount(n)} style={{ flex: 1, padding: 6, borderRadius: 6, background: mineCount === n ? "#f6c64c" : "#1c2940", color: mineCount === n ? "#000" : "#fff", border: "none", fontWeight: 800 }}>{n}</button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6 }}>
        {grid.map((cell, i) => (
          <button key={i} onClick={() => openCell(i)} style={{ aspectRatio: "1", borderRadius: 10, fontSize: 22, border: "1px solid #35435c", background: cell === "hidden" ? "#1c2940" : cell === "safe" ? "#168653" : "#dc2626", color: "#fff" }}>
            {cell === "hidden" ? "?" : cell === "safe" ? "⭐" : "💣"}
          </button>
        ))}
      </div>
      <p style={{ color: "#aaa", fontSize: 12, marginTop: 8 }}>Opened: {opened} | Multiplier: {multiplier}x | Win: {Math.floor(bet * multiplier)}</p>
      {!playing && !dead && opened === 0 && <button className="play-button" onClick={startGame}>▶️ Play Mines</button>}
      {playing && (
        <>
          <button className="play-button" onClick={() => setAuto(true)}>{auto ? "🤖 Auto Chal Raha Hai..." : "🤖 AUTO PLAY"}</button>
          <button className="play-button" onClick={cashout} style={{ background: "#168653", color: "#fff" }}>💰 CASHOUT - {Math.floor(bet * multiplier)}</button>
          <button className="play-button" onClick={() => setAuto(false)} style={{ background: "#1c2940", color: "#fff" }}>⏸️ Auto Roko</button>
        </>
      )}
      {(dead || (!playing && opened > 0)) && <button className="play-button" onClick={reset} style={{ background: "#1c2940", color: "#f6c64c" }}>🔄 Naya Game</button>}
    </div>
  );
}

function ChickenGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [msg, setMsg] = useState("GO dabao, jitna chahe aage jao, jab chahe CASHOUT karo 🐔");
  const [dead, setDead] = useState(false);
  function calcMulti(s) { if (s === 0) return 1; return Math.round(1.02 * Math.pow(1.16, s - 1) * 100) / 100; }
  const multi = calcMulti(step);
  function start() {
    if (bet > coins) return setMsg("Coins kam hain!");
    setCoins((c) => c - bet);
    setStep(0); setPlaying(true); setDead(false);
    setMsg("Chalo! GO dabao...");
  }
  function go() {
    if (!playing) return;
    if (Math.random() < 0.20) {
      setDead(true); setPlaying(false);
      setMsg("💥 Murgi mar gayi!");
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      addHistory({ id: Date.now(), choice: "CHICKEN-DEAD", won: false, profit: 0, amount: bet });
    } else {
      let ns = step + 1;
      setStep(ns);
      setMsg(`✅ Step ${ns} - Ab ${calcMulti(ns)}x hai`);
    }
  }
  function cashout() {
    if (!playing) return;
    let win = Math.floor(bet * multi);
    setCoins((c) => c + win);
    setMsg(`🎉 CASHOUT! +${win} Coins (${multi}x)`);
    addHistory({ id: Date.now(), choice: "CHICKEN-CASHOUT", won: true, profit: win, amount: bet });
    setPlaying(false);
  }
  return (
    <div>
      <h2 style={{ textAlign: "center" }}>🐔 Step {step} - {multi}x</h2>
      <p className="game-message">{msg}</p>
      <div className="chicken-road">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="chicken-lane">
            {i === 2 && <span className="chicken-player">🐔</span>}
            {i !== 2 && <span className="car">🚗</span>}
          </div>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} disabled={playing} />
      {!playing && !dead && <button className="play-button" onClick={start}>START 🐔</button>}
      {playing && (<><button className="play-button" onClick={go}>GO ➡️</button><button className="play-button" onClick={cashout} style={{ background: "#168653", color: "#fff" }}>CASHOUT {Math.floor(bet * multi)}</button></>)}
      {dead && <button className="play-button" onClick={() => { setStep(0); setDead(false); setMsg("Naya game - START dabao"); }}>🔄 Naya Game</button>}
    </div>
  );
}

function SimplePickGame({ coins, setCoins, bet, setBet, addHistory, title, options, labels }) {
  const [pick, setPick] = useState(options[0]);
  const [msg, setMsg] = useState(title + " - chuno aur PLAY dabao");
  const [result, setResult] = useState("?");
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    const winIdx = Math.floor(Math.random() * options.length);
    const winOpt = options[winIdx];
    setResult(labels ? labels[winIdx] : winOpt);
    let won = pick === winOpt;
    if (won) {
      setCoins((c) => c + bet);
      setMsg(`🎉 WON! Aaya ${labels ? labels[winIdx] : winOpt} +${bet}`);
    } else {
      setCoins((c) => c - bet);
      setMsg(`😔 LOST! Aaya ${labels ? labels[winIdx] : winOpt} -${bet}`);
    }
    addHistory({ id: Date.now(), choice: title + "-" + pick, won, profit: bet, amount: bet });
  }
  return (
    <div>
      <h2 style={{ textAlign: "center" }}>{title} - Result: {result}</h2>
      <p className="game-message">{msg}</p>
      <div className="choices">
        {options.map((p, i) => (
          <button key={p} className={pick === p ? "active" : ""} onClick={() => setPick(p)}><b>{labels ? labels[i] : p.toUpperCase()}</b></button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>PLAY</button>
    </div>
  );
}

export default function App() {
  const [coins, setCoins] = useState(5000);
  const [bet, setBet] = useState(100);
  const [selected, setSelected] = useState("wingo");
  const [history, setHistory] = useState([]);

  function addHistory(h) { setHistory((prev) => [h, ...prev].slice(0, 20)); }

  function renderGame() {
    const props = { coins, setCoins, bet, setBet, addHistory };
    if (selected === "seven") return <SevenGame {...props} />;
    if (selected === "wingo") return <WingoGame {...props} />;
    if (selected === "dragon") return <DragonGame {...props} />;
    if (selected === "mines") return <MinesGame {...props} />;
    if (selected === "chicken") return <ChickenGame {...props} />;
    if (selected === "color") return <SimplePickGame {...props} title="Color Prediction" options={["red", "green", "violet"]} labels={["🔴 Red", "🟢 Green", "🟣 Violet"]} />;
    if (selected === "vortex") return <SimplePickGame {...props} title="Vortex" options={["left", "right", "center"]} labels={["⬅️ Left", "➡️ Right", "🎯 Center"]} />;
    if (selected === "bigsmall") return <SimplePickGame {...props} title="Big Small" options={["big", "small"]} labels={["📈 Big", "📉 Small"]} />;
    if (selected === "match") return <SimplePickGame {...props} title="Color Match" options={["red", "green", "blue", "yellow"]} labels={["🔴", "🟢", "🔵", "🟡"]} />;
    return <WingoGame {...props} />;
  }

  return (
    <div className="app">
      <div className="topbar">
        <div className="brand">VIP <span>GAME</span></div>
        <div className="wallet">🪙 {coins}</div>
      </div>

      <div className="welcome">
        <div>
          <small>WELCOME BACK</small>
          <h2>Hello, Player 👋</h2>
          <p>Virtual coins se khelo, masti karo</p>
        </div>
        <div className="avatar">😎</div>
      </div>

      <div className="hero">
        <small>🔥 TODAY'S OFFER</small>
        <h1>100% Bonus on First Play</h1>
        <p>Har game me jeeto aur coins badhao</p>
        <div className="hero-emoji">🎰🎲</div>
      </div>

      <div className="section">
        <div className="section-heading"><h2>All Games</h2><span>9 GAMES LIVE</span></div>
        <div className="games-grid">
          {games.map((g) => (
            <button key={g.id} onClick={() => setSelected(g.id)} className={`game-card ${selected === g.id ? "selected" : ""}`}>
              <span className="game-icon">{g.icon}</span>
              <b>{g.name}</b>
              <small>{g.tag}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="game-panel">{renderGame()}</div>

      <div className="section">
        <div className="section-heading"><h2>History</h2></div>
        {history.length === 0 && <div className="empty">Abhi koi game nahi khela</div>}
        {history.map((h) => (
          <div key={h.id} className="history-row">
            <div><b>{h.choice}</b><small>{h.won ? "Win" : "Loss"}</small></div>
            <b className={h.won ? "win" : "loss"}>{h.won ? `+${h.profit}` : `-${h.amount}`}</b>
          </div>
        ))}
      </div>

      <footer>
        <p>Demo Game - Sirf virtual coins ke liye</p>
        <button onClick={() => setCoins(5000)}>Reset Coins 5000</button>
      </footer>
    </div>
  );
}