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

// ============ 7 UP DOWN ============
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
    addHistory({ id: Date.now(), dice: [a, b], total, choice: "7UP-" + pick, won, profit: bet, amount: bet });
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

// ============ WINGO ============
function WingoGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [num, setNum] = useState("?");
  const [pick, setPick] = useState("red");
  const [msg, setMsg] = useState("Pick Green / Violet / Red / Number / Big / Small");
  const [multi, setMulti] = useState(1);
  const [timeLeft, setTimeLeft] = useState(30);
  const [period, setPeriod] = useState("202612100001");

  useEffect(() => {
    const t = setInterval(() => {
      setTimeLeft((s) => (s <= 1 ? 30 : s - 1));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  function play() {
    if (bet * multi > coins) return setMsg("coins kam hain!");
    const n = Math.floor(Math.random() * 10);
    setNum(n);
    let color = n === 0 ? "red-violet" : n === 5 ? "green-violet" : n % 2 === 0 ? "red" : "green";
    let bs = n >= 5 ? "Big" : "Small";
    let won = false;
    if (pick === color || pick === String(n) || pick === bs) won = true;
    if (pick === "red" && color === "red-violet") won = true;
    if (pick === "green" && color === "green-violet") won = true;

    if (won) {
      const win = bet * multi * 2;
      setCoins((c) => c + win);
      setMsg(`👑 WON! Number ${n} • ${bs} • ${color} +${win} balance`);
    } else {
      setCoins((c) => c - bet * multi);
      setMsg(`😔 LOST! Number ${n} • ${bs} • ${color} -${bet * multi}`);
    }
    addHistory({ id: Date.now(), dice: [n], total: n, choice: "WINGO-" + pick, won, profit: bet * multi * 2, amount: bet * multi });
    setPeriod((p) => String(Number(p) + 1));
  }

  return (
    <div style={{ background: "#0a0a0a", border: "1px solid #d4af37", borderRadius: 16, padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1a1a1a", padding: 12, borderRadius: 12, border: "1px solid #d4af37" }}>
        <div>
          <small style={{ color: "#d4af37" }}>TIME REMAINING - WIN GO 1Min</small>
          <h2 style={{ color: "#fff" }}>00:{String(timeLeft).padStart(2, "0")}</h2>
          <p style={{ color: "#aaa", fontSize: 12 }}>Period: {period}</p>
        </div>
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg,#f5d67b,#d4af37)", color: "#000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 900 }}>{num}</div>
      </div>
      <p className="game-message" style={{ color: "#d4af37" }}>{msg}</p>
      <div className="choices">
        <button className={pick === "green" ? "active" : ""} style={{ background: "#16a34a" }} onClick={() => setPick("green")}><b>Green</b></button>
        <button className={pick === "violet" ? "active" : ""} style={{ background: "#7c3aed" }} onClick={() => setPick("violet")}><b>Violet</b></button>
        <button className={pick === "red" ? "active" : ""} style={{ background: "#dc2626" }} onClick={() => setPick("red")}><b>Red</b></button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6, marginTop: 10 }}>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button key={n} onClick={() => setPick(String(n))} style={{ padding: 12, borderRadius: "50%", border: pick === String(n) ? "3px solid #d4af37" : "2px solid #d4af37", background: pick === String(n) ? "#d4af37" : "#111", color: pick === String(n) ? "#000" : "#fff", fontWeight: 800, fontSize: 18 }}>{n}</button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
        <button onClick={() => setPick(String(Math.floor(Math.random() * 10)))} style={{ background: "#333", color: "#d4af37", border: "1px solid #d4af37", padding: "8px 12px", borderRadius: 20 }}>Random</button>
        {[1, 5, 10, 20, 50, 100].map((m) => (
          <button key={m} onClick={() => setMulti(m)} style={{ background: multi === m ? "#d4af37" : "#1a1a1a", color: multi === m ? "#000" : "#fff", border: "1px solid #d4af37", padding: "8px 10px", borderRadius: 20, fontWeight: 800 }}>X{m}</button>
        ))}
      </div>
      <div className="choices" style={{ marginTop: 10 }}>
        <button className={pick === "Big" ? "active" : ""} onClick={() => setPick("Big")}><b>Big</b></button>
        <button className={pick === "Small" ? "active" : ""} onClick={() => setPick("Small")}><b>Small</b></button>
      </div>
      <p style={{ color: "#d4af37", fontSize: 13, marginTop: 8 }}>Pick: {pick} | Bet: {bet} | Multi: X{multi} | Total: {bet * multi}</p>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play} style={{ background: "linear-gradient(135deg,#f5d67b,#d4af37)", color: "#000" }}>PLAY WIN GO 👑</button>
    </div>
  );
}

// ============ DRAGON TIGER ============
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
    addHistory({ id: Date.now(), dice: [a, b], total: a + b, choice: "DRAGON-" + pick, won, profit: bet, amount: bet });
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

// ============ MINES ============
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
    setMsg(`Game shuru! ${mineCount} Bomb kahin bhi chhupe hai - Bach ke!`);
  }

  function openCell(idx) {
    if (!playing || dead) return;
    if (grid[idx] !== "hidden") return;
    let newGrid = [...grid];
    if (mines.includes(idx)) {
      newGrid[idx] = "mine";
      mines.forEach((mi) => { newGrid[mi] = "mine"; });
      setGrid(newGrid);
      setDead(true); setPlaying(false); setAuto(false);
      setMsg("💥 GAME OVER! Bomb fat gaya!");
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      addHistory({ id: Date.now(), dice: [opened], total: opened, choice: "MINES-BOMB", won: false, profit: 0, amount: bet });
    } else {
      newGrid[idx] = "safe";
      setGrid(newGrid);
      let no = opened + 1;
      setOpened(no);
      let m = calcMulti(no);
      setMultiplier(m);
      setMsg(`✅ Safe! ${no} khul gaye - Ab ${m}x hai, Cashout kar lo ya aage jao`);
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
    setMsg(`🎉 CASHOUT! +${win} Coins (${multiplier}x) - ${opened} safe khole`);
    addHistory({ id: Date.now(), dice: [opened], total: opened, choice: "MINES-CASHOUT", won: true, profit: win, amount: bet });
    setPlaying(false); setAuto(false);
  }

  function reset() {
    setOpened(0); setDead(false); setPlaying(false); setAuto(false);
    setGrid(Array(25).fill("hidden")); setMultiplier(1);
    setMsg("Naya game - Play dabao");
  }

  return (
    <div style={{ background: "#0a0a0a", border: "1px solid #d4af37", borderRadius: 16, padding: 12 }}>
      <h2 style={{ color: "#fff", textAlign: "center" }}>💣 MINES <span style={{ color: "#d4af37" }}>PRO</span></h2>
      <p style={{ color: "#d4af37", textAlign: "center", fontWeight: 700 }}>{msg}</p>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <div style={{ flex: 1, background: "#1a1a1a", padding: 10, borderRadius: 10, border: "1px solid #333" }}>
          <small style={{ color: "#aaa" }}>Bet Amount</small>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button onClick={() => !playing && setBet(Math.max(1, bet - 1))} style={{ background: "#333", color: "#fff", border: "none", padding: "4px 10px", borderRadius: 6 }}>−</button>
            <b style={{ color: "#fff" }}>{bet}</b>
            <button onClick={() => !playing && setBet(bet + 1)} style={{ background: "#333", color: "#fff", border: "none", padding: "4px 10px", borderRadius: 6 }}>+</button>
          </div>
        </div>
        <div style={{ flex: 1, background: "#1a1a1a", padding: 10, borderRadius: 10, border: "1px solid #333" }}>
          <small style={{ color: "#aaa" }}>Mines</small>
          <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
            {[1, 3, 5, 10].map((n) => (
              <button key={n} onClick={() => !playing && setMineCount(n)} style={{ flex: 1, padding: 6, borderRadius: 6, background: mineCount === n ? "#d4af37" : "#333", color: mineCount === n ? "#000" : "#fff", border: "none", fontWeight: 800 }}>{n}</button>
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: "grid", grid