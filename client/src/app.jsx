import React, { useEffect, useState } from "react";
import "./style.css";

const API = "https://sevenupdown-vip.onrender.com";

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
        {[50, 100, 250, 500,  500,  1000,  2000,  5000].map((a) => (
          <button key={a} className={bet === a ? "bet-active" : ""} onClick={() => setBet(a)} disabled={disabled}>
            {a}
          </button>
        ))}
      </div>
      <input className="bet-input" type="number" min="10" max="5000" value={bet} onChange={(e) => setBet(Number(e.target.value))} disabled={disabled} />
    </>
  );
}

function WingoGame({ balance, set balance, bet, setBet, addHistory }) {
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
    if (bet * multi > balance) return setMsg("balance kam hain!");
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
      setbalance((c) => c + win);
      setMsg(`👑 WON! Number ${n} • ${bs} • ${color} +${win} balance`);
    } else {
      set balance((c) => c - bet * multi);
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
        {[0,1,2,3,4,5,6,7,8,9].map((n) => (
          <button key={n} onClick={() => setPick(String(n))} style={{ padding: 12, borderRadius: "50%", border: pick === String(n) ? "3px solid #d4af37" : "2px solid #d4af37", background: pick === String(n) ? "#d4af37" : "#111", color: pick === String(n) ? "#000" : "#fff", fontWeight: 800, fontSize: 18 }}>{n}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
        <button onClick={() => setPick(String(Math.floor(Math.random() * 10)))} style={{ background: "#333", color: "#d4af37", border: "1px solid #d4af37", padding: "8px 12px", borderRadius: 20 }}>Random</button>
        {[1,5,10,20,50,100].map((m) => (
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
  }
  return (
    <div>
      <div className="dice-area"><div className="die" style={{ fontSize: 32 }}>{num}</div></div>
      <p className="game-message">{msg}</p>
      <div className="choices">
        {["red", "green", "big", "small"].map((p) => (
          <button key={p} className={pick === p ? "active" : ""} onClick={() => setPick(p)}><b>{p.toUpperCase()}</b></button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>PLAY WINGO 🎯</button>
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

function MinesGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [grid, setGrid] = useState(Array(25).fill("hidden")); // hidden / safe / mine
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
    // Jitne zyada khule, utna zyada multiplier
    return Math.round((1 + open * 0.35 + open * open * 0.02) * 100) / 100;
  }

  function startGame() {
    if (bet > coins) return setMsg("Coins kam hain!");
    // Random mines - kahin bhi ho sakta hai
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

  // EK CELL KHOLO - LINE WISE KE LIYE
  function openCell(idx) {
    if (!playing || dead) return;
    if (grid[idx] !== "hidden") return;
    let newGrid = [...grid];
    if (mines.includes(idx)) {
      // BOMB FAT GAYA
      newGrid[idx] = "mine";
      // Saare bomb dikha do
      mines.forEach((mi) => { newGrid[mi] = "mine"; });
      setGrid(newGrid);
      setDead(true); setPlaying(false); setAuto(false);
      setMsg("💥 GAME OVER! Bomb fat gaya!");
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = "sawtooth"; o.frequency.setValueAtTime(200, ctx.currentTime);
        o.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.5);
        g.gain.setValueAtTime(0.5, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        o.start(); o.stop(ctx.currentTime + 0.6);
      } catch(e) {}
      if (navigator.vibrate) navigator.vibrate([200,100,200]);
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

  // AUTO PLAY - LINE WISE
  function autoPlay() {
    if (!playing) return;
    setAuto(true);
    setMsg("🤖 Auto chal raha hai - Line wise khul raha hai...");
  }

  // Auto ka timer - har 700ms me ek cell khulega line wise
  useEffect(() => {
    if (!auto || !playing || dead) return;
    const t = setInterval(() => {
      // Line wise order: 0,1,2,3,4 fir 5,6,7,8,9 fir 10... 
      // Jo abhi tak hidden hai, usme se pehla wala kholo
      let nextIdx = grid.findIndex((g) => g === "hidden");
      if (nextIdx === -1) {
        clearInterval(t); setAuto(false);
        return;
      }
      openCell(nextIdx);
    }, 700);
    return () => clearInterval(t);
  }, [auto, grid, playing]);

  function cashout() {
    if (!playing) return;
    let win = Math.floor(bet * multiplier);
    setCoins((c) => c + win);
    setMsg(`🎉 CASHOUT! +${win} Coins (${multiplier}x) - ${opened} safe khole`);
    addHistory({ id: Date.now(), dice: [opened], total: opened, choice: "MINES-CASHOUT", won: true, profit: win, amount: bet });
    setPlaying(false); setAuto(false);
  }

  return (
    <div style={{ background: "#0a0a0a", border: "1px solid #d4af37", borderRadius: 16, padding: 12 }}>
      <h2 style={{ color: "#fff", textAlign: "center" }}>💣 MINES <span style={{ color: "#d4af37" }}>PRO</span></h2>
      <p style={{ color: "#d4af37", textAlign: "center", fontWeight: 700 }}>{msg}</p>

      {/* Bet + Mines Count */}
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
            {[1,3,5,10].map((n) => (
              <button key={n} onClick={() => !playing && setMineCount(n)} style={{ flex: 1, padding: 6, borderRadius: 6, background: mineCount === n ? "#d4af37" : "#333", color: mineCount === n ? "#000" : "#fff", border: "none", fontWeight: 800 }}>{n}</button>
            ))}
          </div>
        </div>
      </div>

      {/* GRID - 5x5 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6 }}>
        {grid.map((cell, i) => (
          <button key={i} onClick={() => openCell(i)} style={{
            aspectRatio: "1", borderRadius: 10, fontSize: 24, border: "1px solid #d4af37",
            background: cell === "hidden" ? "#1a1a1a" : cell === "safe" ? "#22c55e" : "#dc2626",
            color: "#fff", fontWeight: 800
          }}>
            {cell === "hidden" ? "?" : cell === "safe" ? "⭐" : "💣"}
          </button>
        ))}
      </div>

      <p style={{ color: "#aaa", textAlign: "center", fontSize: 12, marginTop: 8 }}>
        Line 1: 1-5 | Line 2: 6-10 | Line 3: 11-15 | Line 4: 16-20 | Line 5: 21-25
        <br />Opened: {opened} | Multiplier: {multiplier}x | Win: {Math.floor(bet * multiplier)}
      </p>

      {!playing && !dead && opened === 0 && (
        <button onClick={startGame} style={{ width: "100%", background: "#22c55e", color: "#fff", border: "none", padding: 15, borderRadius: 10, marginTop: 8, fontSize: 18, fontWeight: 900 }}>▶️ Play Mines</button>
      )}
      {playing && (
        <>
          <button onClick={autoPlay} style={{ width: "100%", background: auto ? "#666" : "#d4af37", color: auto ? "#fff" : "#000", border: "none", padding: 15, borderRadius: 10, marginTop: 8, fontSize: 18, fontWeight: 900 }}>
            {auto ? "🤖 Auto Chal Raha Hai... Ruko" : "🤖 AUTO PLAY - Line Wise"}
          </button>
          <button onClick={cashout} style={{ width: "100%", background: "#22c55e", color: "#fff", border: "none", padding: 15, borderRadius: 10, marginTop: 8, fontSize: 18, fontWeight: 900 }}>💰 CASHOUT - {Math.floor(bet * multiplier)} Coins</button>
          <button onClick={() => setAuto(false)} style={{ width: "100%", background: "#333", color: "#fff", border: "none", padding: 10, borderRadius: 10, marginTop: 6 }}>⏸️ Auto Roko - Khud Khelo</button>
        </>
      )}
      {(dead || (!playing && opened > 0)) && (
        <button onClick={() => { setOpened(0); setDead(false); setPlaying(false); setGrid(Array(25).fill("hidden")); setMsg("Naya game - Play dabao"); }} style={{ width: "100%", background: "#333", color: "#d4af37", border: "1px solid #d4af37", padding: 14, borderRadius: 10, marginTop: 8, fontWeight: 800 }}>🔄 Naya Game</button>
      )}

      {dead && (
        <div style={{ background: "rgba(220,38,38,0.2)", border: "2px solid #dc2626", borderRadius: 12, padding: 14, textAlign: "center", marginTop: 10 }}>
          <h2 style={{ color: "#ff0000" }}>💥 GAME OVER</h2>
          <p style={{ color: "#fff" }}>Bomb fat gaya! {opened} safe khole the</p>
        </div>
      )}
    </div>
  );
}

  return (
    <div>
      <p className="game-message">{msg}</p>
      <p style={{ textAlign: "center" }}>Multiplier: {multi.toFixed(1)}x | Safe: {opened.length}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 6 }}>
        {Array.from({ length: 25 }).map((_, i) => (
          <button key={i} style={{ padding: 12, borderRadius: 8, background: opened.includes(i) ? (mines.includes(i) ? "#ff4444" : "#22c55e") : "#1e293b", color: "#fff", fontSize: 18 }}>
            {opened.includes(i) ? (mines.includes(i) ? "💣" : "💎") : "?"}
          </button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} disabled={running} />
      <button className="play-button" onClick={start} disabled={running}>
        {running ? "BOX KHUL RAHE HAI..." : "START MINES 💣"}
      </button>
      <small className="demo-note">Bet lagate hi box ek-ek karke auto khulenge. Bomb = Game Over.</small>
    </div>
  );
}

function ChickenGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [msg, setMsg] = useState("GO dabao, jitna chahe aage jao, jab chahe CASHOUT karo 🐔");
  const [multiplier, setMultiplier] = useState(1);
  const [level, setLevel] = useState("Easy");
  const [dead, setDead] = useState(false);

  function calcMulti(s) {
    if (s === 0) return 1;
    let m = 1.02 * Math.pow(1.16, s - 1);
    return Math.round(m * 100) / 100;
  }

  // MARNE WALI AWAAZ
  function playCrashSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      // Dham wala sound - neeche wala boom
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.5, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
      osc.start();
      osc.stop(ctx.currentTime + 0.6);
      // Second - chik chik wali awaaz
      setTimeout(() => {
        const o2 = ctx.createOscillator();
        const g2 = ctx.createGain();
        o2.connect(g2); g2.connect(ctx.destination);
        o2.type = "square";
        o2.frequency.setValueAtTime(800, ctx.currentTime);
        o2.frequency.setValueAtTime(300, ctx.currentTime + 0.15);
        g2.gain.setValueAtTime(0.3, ctx.currentTime);
        g2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        o2.start(); o2.stop(ctx.currentTime + 0.3);
      }, 100);
    } catch(e) {}
    // Backup - phone vibrate bhi karega
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  }

  function playGoSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = "sine"; o.frequency.setValueAtTime(500, ctx.currentTime);
      o.frequency.setValueAtTime(800, ctx.currentTime + 0.1);
      g.gain.setValueAtTime(0.2, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      o.start(); o.stop(ctx.currentTime + 0.15);
    } catch(e) {}
  }

  function playCashSound() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [600, 800, 1000].forEach((f, i) => {
        const o = ctx.createOscillator(); const g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.type = "sine"; o.frequency.setValueAtTime(f, ctx.currentTime + i * 0.1);
        g.gain.setValueAtTime(0.25, ctx.currentTime + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.2);
        o.start(ctx.currentTime + i * 0.1); o.stop(ctx.currentTime + i * 0.1 + 0.2);
      });
    } catch(e) {}
  }

  function start() {
    if (bet > coins) return setMsg("Coins kam hain!");
    setCoins((c) => c - bet);
    setStep(0); setPlaying(true); setDead(false); setMultiplier(1.02);
    setMsg("Shuru! Ab GO dabate jao, CASHOUT jab man kare!");
  }

  function go() {
    if (!playing || dead) return;
    let risk = level === "Easy" ? 0.10 : level === "Medium" ? 0.18 : level === "Hard" ? 0.25 : 0.32;
    if (Math.random() < risk) {
      playCrashSound();
      setDead(true); setPlaying(false);
      setMsg("💥 GAME OVER! Gaadi ne uda diya!");
      addHistory({ id: Date.now(), dice: [step], total: step, choice: "CHICKEN-" + level, won: false, profit: 0, amount: bet });
      return;
    }
    playGoSound();
    let ns = step + 1;
    setStep(ns);
    let m = calcMulti(ns);
    setMultiplier(m);
    setMsg(`Step ${ns} - Ab ${m}x hai! GO dabao ya CASHOUT karo`);
  }

  function cashout() {
    if (!playing && step === 0) return;
    if (dead) return;
    playCashSound();
    let win = Math.floor(bet * multiplier);
    setCoins((c) => c + win);
    setMsg(`🎉 CASHOUT HO GAYA! +${win} Coins (${multiplier}x)`);
    addHistory({ id: Date.now(), dice: [step], total: step, choice: "CHICKEN-CASHOUT", won: true, profit: win, amount: bet });
    setPlaying(false);
  }

  function resetGame() {
    setStep(0); setPlaying(false); setDead(false); setMultiplier(1);
    setMsg("Naya game - Play dabao");
  }

  return (
    <div style={{ background: "#0a0a0a", border: "1px solid #d4af37", borderRadius: 16, padding: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ color: "#fff" }}>CHICKEN<span style={{ color: "#dc2626" }}>2</span>ROAD</h2>
        <b style={{ color: "#d4af37" }}>{coins} INR</b>
      </div>
      <p style={{ color: "#d4af37", textAlign: "center", margin: "8px 0", fontWeight: 700 }}>{msg}</p>

      {/* ROAD */}
      <div style={{ background: "#5a5a5a", borderRadius: 12, height: 240, position: "relative", overflow: "hidden", border: "2px solid #333" }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "15%", background: "#a8a8a8", borderRight: "3px solid #888", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 28 }}>🌳</span><span style={{ fontSize: 28 }}>🌳</span>
        </div>
        {[0,1,2,3,4].map((i) => {
          let m = calcMulti(step + i);
          return (
            <div key={i} style={{ position: "absolute", left: `${20 + i * 18}%`, top: "42%", width: 54, height: 54, borderRadius: "50%", background: i === 0 ? "#d4af37" : "#333", border: "3px solid #222", display: "flex", alignItems: "center", justifyContent: "center", color: i === 0 ? "#000" : "#fff", fontWeight: 800, fontSize: 11 }}>
              {m}x
            </div>
          );
        })}
        <div style={{ position: "absolute", left: "16%", top: "38%", fontSize: 50, zIndex: 5 }}>{dead ? "🍗" : "🐔"}</div>
        {dead && <div style={{ position: "absolute", left: "14%", top: "22%", fontSize: 36 }}>💥🚗</div>}
        <div style={{ position: "absolute", right: 6, top: 8, background: "#000", color: "#d4af37", padding: "4px 8px", borderRadius: 8, fontSize: 12, fontWeight: 800 }}>NOW: {multiplier}x</div>

        {/* GAME OVER OVERLAY */}
        {dead && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
            <div style={{ fontSize: 60 }}>💥🍗</div>
            <h1 style={{ color: "#ff0000", fontSize: 42, fontWeight: 900, margin: "5px 0", textShadow: "0 0 20px #ff0000" }}>GAME OVER</h1>
            <p style={{ color: "#fff", fontSize: 16 }}>Gaadi ne murgi ko uda diya!</p>
            <p style={{ color: "#d4af37", fontSize: 16, fontWeight: 800 }}>Step {step} pe haar gaye - {bet} Coins gaye</p>
            <button onClick={resetGame} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "12px 24px", borderRadius: 10, fontSize: 18, fontWeight: 900, marginTop: 10 }}>🔄 FIR SE KHELO</button>
          </div>
        )}
      </div>

      <div style={{ background: "#1a1a1a", borderRadius: 14, padding: 12, marginTop: 12, border: "1px solid #333" }}>
        <div style={{ display: "flex", gap: 6 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", background: "#333", borderRadius: 8, padding: "0 8px" }}>
            <button onClick={() => !playing && setBet(Math.max(1, bet - 1))} style={{ background: "none", border: "none", color: "#fff", fontSize: 20 }}>−</button>
            <span style={{ flex: 1, textAlign: "center", color: "#fff" }}>{bet}.00 INR</span>
            <button onClick={() => !playing && setBet(bet + 1)} style={{ background: "none", border: "none", color: "#fff", fontSize: 20 }}>+</button>
          </div>
          <button onClick={() => !playing && setBet(Math.max(1, Math.floor(bet * 0.5)))} style={{ background: "#444", color: "#fff", border: "none", borderRadius: 8, padding: "10px 12px" }}>x0.5</button>
          <button onClick={() => !playing && setBet(bet * 2)} style={{ background: "#444", color: "#fff", border: "none", borderRadius: 8, padding: "10px 12px" }}>x2.0</button>
        </div>
        <select value={level} onChange={(e) => setLevel(e.target.value)} style={{ width: "100%", background: "#333", color: "#fff", border: "none", padding: 12, borderRadius: 8, marginTop: 8, fontWeight: 700 }}>
          <option>Easy</option><option>Medium</option><option>Hard</option><option>Hardcore</option>
        </select>
        {!playing && !dead && step === 0 && (
          <button onClick={start} style={{ width: "100%", background: "#22c55e", color: "#fff", border: "none", padding: 16, borderRadius: 10, marginTop: 8, fontSize: 22, fontWeight: 900 }}>Play</button>
        )}
        {playing && (
          <>
            <button onClick={go} style={{ width: "100%", background: "#d4af37", color: "#000", border: "none", padding: 16, borderRadius: 10, marginTop: 8, fontSize: 20, fontWeight: 900 }}>GO ➡️ Aage Jao - {multiplier}x</button>
            <button onClick={cashout} style={{ width: "100%", background: "#22c55e", color: "#fff", border: "none", padding: 16, borderRadius: 10, marginTop: 8, fontSize: 20, fontWeight: 900 }}>💰 CASHOUT - {Math.floor(bet * multiplier)} Coins Lo</button>
          </>
        )}
        {!playing && step > 0 && !dead && (
          <button onClick={resetGame} style={{ width: "100%", background: "#333", color: "#d4af37", border: "1px solid #d4af37", padding: 14, borderRadius: 10, marginTop: 8, fontSize: 18, fontWeight: 800 }}>🔄 Naya Game Khelo</button>
        )}
      </div>
    </div>
  );
}

function ColorGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [col, setCol] = useState("❓");
  const [pick, setPick] = useState("red");
  const [msg, setMsg] = useState("Color chuno");
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    let cols = ["red", "green", "violet"];
    let r = cols[Math.floor(Math.random() * 3)];
    setCol(r === "red" ? "🔴" : r === "green" ? "🟢" : "🟣");
    if (r === pick) {
      setCoins((c) => c + bet);
      setMsg(`🎉 WON! ${r} +${bet}`);
    } else {
      setCoins((c) => c - bet);
      setMsg(`😔 LOST! ${r} -${bet}`);
    }
    addHistory({ id: Date.now(), dice: [r], total: 0, choice: "COLOR-" + pick, won: r === pick, profit: bet, amount: bet });
  }
  return (
    <div>
      <div className="dice-area"><div className="die" style={{ fontSize: 32 }}>{col}</div></div>
      <p className="game-message">{msg}</p>
      <div className="choices">
        {["red", "green", "violet"].map((p) => (
          <button key={p} className={pick === p ? "active" : ""} onClick={() => setPick(p)}><b>{p.toUpperCase()}</b></button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>PLAY 🎨</button>
    </div>
  );
}

function VortexGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [n, setN] = useState("?");
  const [pick, setPick] = useState("even");
  const [msg, setMsg] = useState("Even / Odd chuno");
  const [spinning, setSpinning] = useState(false);
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    setSpinning(true);
    setMsg("Ghoom raha hai...");
    setTimeout(() => {
      let r = Math.floor(Math.random() * 10);
      setN(r);
      setSpinning(false);
      let won = (pick === "even" && r % 2 === 0) || (pick === "odd" && r % 2 === 1);
      if (won) {
        setCoins((c) => c + bet);
        setMsg(`🎉 WON! ${r}`);
      } else {
        setCoins((c) => c - bet);
        setMsg(`😔 LOST! ${r}`);
      }
      addHistory({ id: Date.now(), dice: [r], total: r, choice: "VORTEX-" + pick, won, profit: bet, amount: bet });
    }, 600);
  }
  return (
    <div>
      <div className="dice-area"><div className={`die ${spinning ? "spin" : ""}`} style={{ fontSize: 32 }}>🌀 {n}</div></div>
      <p className="game-message">{msg}</p>
      <div className="choices">
        {["even", "odd"].map((p) => (
          <button key={p} className={pick === p ? "active" : ""} onClick={() => setPick(p)}><b>{p.toUpperCase()}</b></button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>SPIN VORTEX 🌀</button>
    </div>
  );
}

function BigSmallGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [num, setNum] = useState("?");
  const [pick, setPick] = useState(null);
  const [msg, setMsg] = useState("Big Small - Green / Red / Number chuno");
  const [multi, setMulti] = useState(1);
  const [timeLeft, setTimeLeft] = useState(60);
  const [period, setPeriod] = useState("202612100001");
  const [tab, setTab] = useState("1Min");
  const [history, setHistory] = useState([]);
  const [popup, setPopup] = useState(null);

  useEffect(() => {
    const t = setInterval(() => setTimeLeft((s) => (s <= 1 ? 60 : s - 1)), 1000);
    return () => clearInterval(t);
  }, []);

  function play() {
    if (!pick) return setMsg("Pehle Green / Red / Number / Big / Small chuno");
    if (bet * multi > coins) return setMsg("Coins kam hain!");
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
      setMsg(`👑 WON! ${n} • ${bs} • ${color} +${win}`);
      setPopup({ win, n, bs, color });
    } else {
      setCoins((c) => c - bet * multi);
      setMsg(`😔 LOST! ${n} • ${bs} • ${color} -${bet * multi}`);
      setPopup({ win: 0, n, bs, color });
    }
    setHistory((h) => [{ period, num: n, bs, color }, ...h].slice(0, 10));
    addHistory({ id: Date.now(), dice: [n], total: n, choice: "BIGSMALL-" + pick, won, profit: bet * multi * 2, amount: bet * multi });
    setPeriod((p) => String(Number(p) + 1));
    setTimeout(() => setPopup(null), 3000);
  }

  return (
    <div style={{ background: "#0a0a0a", border: "1px solid #d4af37", borderRadius: 16, padding: 12 }}>
      <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
        {["1Min", "3Min", "5Min", "10Min"].map((t) => (
          <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: 10, borderRadius: 10, background: tab === t ? "linear-gradient(135deg,#f5d67b,#d4af37)" : "#1a1a1a", color: tab === t ? "#000" : "#fff", fontWeight: 800, border: "1px solid #d4af37", fontSize: 12 }}>Win Go<br />{t}</button>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#1a1a1a", padding: 12, borderRadius: 12, border: "1px solid #d4af37" }}>
        <div>
          <small style={{ color: "#d4af37" }}>TIME REMAINING - BIG SMALL {tab}</small>
          <h2 style={{ color: "#fff" }}>00:{String(timeLeft).padStart(2, "0")}</h2>
          <p style={{ color: "#aaa", fontSize: 12 }}>{period}</p>
        </div>
        <div style={{ width: 60, height: 60, borderRadius: "50%", background: "linear-gradient(135deg,#f5d67b,#d4af37)", color: "#000", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 900 }}>{num}</div>
      </div>

      <p style={{ color: "#d4af37", textAlign: "center", margin: "10px 0" }}>{msg}</p>

      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => setPick("green")} style={{ flex: 1, padding: 14, borderRadius: 10, background: "#16a34a", color: "#fff", fontWeight: 800, border: pick === "green" ? "3px solid #d4af37" : "none" }}>Green</button>
        <button onClick={() => setPick("violet")} style={{ flex: 1, padding: 14, borderRadius: 10, background: "#7c3aed", color: "#fff", fontWeight: 800, border: pick === "violet" ? "3px solid #d4af37" : "none" }}>Violet</button>
        <button onClick={() => setPick("red")} style={{ flex: 1, padding: 14, borderRadius: 10, background: "#dc2626", color: "#fff", fontWeight: 800, border: pick === "red" ? "3px solid #d4af37" : "none" }}>Red</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 8, marginTop: 12 }}>
        {[0,1,2,3,4,5,6,7,8,9].map((n) => (
          <button key={n} onClick={() => setPick(String(n))} style={{ padding: 12, borderRadius: "50%", background: pick === String(n) ? "#d4af37" : "#111", color: pick === String(n) ? "#000" : "#fff", border: "2px solid #d4af37", fontWeight: 800, fontSize: 18 }}>{n}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 12, flexWrap: "wrap" }}>
        <button onClick={() => setPick(String(Math.floor(Math.random() * 10)))} style={{ background: "#333", color: "#d4af37", border: "1px solid #d4af37", padding: "8px 12px", borderRadius: 20 }}>Random</button>
        {[1,5,10,20,50,100].map((m) => (
          <button key={m} onClick={() => setMulti(m)} style={{ background: multi === m ? "#d4af37" : "#1a1a1a", color: multi === m ? "#000" : "#fff", border: "1px solid #d4af37", padding: "8px 10px", borderRadius: 20, fontWeight: 800 }}>X{m}</button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button onClick={() => setPick("Big")} style={{ flex: 1, padding: 14, borderRadius: 10, background: pick === "Big" ? "#d4af37" : "#1a1a1a", color: pick === "Big" ? "#000" : "#fff", border: "1px solid #d4af37", fontWeight: 800 }}>Big</button>
        <button onClick={() => setPick("Small")} style={{ flex: 1, padding: 14, borderRadius: 10, background: pick === "Small" ? "#d4af37" : "#1a1a1a", color: pick === "Small" ? "#000" : "#fff", border: "1px solid #d4af37", fontWeight: 800 }}>Small</button>
      </div>

      <p style={{ color: "#d4af37", fontSize: 13, marginTop: 10 }}>Pick: {pick || "Kuch chuno"} | Total: {bet * multi}</p>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play} style={{ background: "linear-gradient(135deg,#f5d67b,#d4af37)", color: "#000" }}>PLAY BIG SMALL 👑</button>

      <div style={{ marginTop: 14, background: "#111", borderRadius: 12, padding: 10, border: "1px solid #333" }}>
        <h3 style={{ color: "#d4af37", fontSize: 14 }}>📜 Game History</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 1fr 1fr", fontSize: 12, color: "#aaa", padding: "8px 0" }}><span>Period</span><span>Number</span><span>Big Small</span><span>Color</span></div>
        {history.map((h, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr 1fr 1fr", fontSize: 12, padding: "6px 0", borderTop: "1px solid #222" }}><span>{h.period.slice(-4)}</span><b style={{ color: "#d4af37" }}>{h.num}</b><span>{h.bs}</span><span>{h.color}</span></div>
        ))}
        {history.length === 0 && <p style={{ color: "#777", fontSize: 12, textAlign: "center" }}>Abhi koi history nahi hai</p>}
      </div>

      {popup && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 99 }}>
          <div style={{ background: "#111", border: "2px solid #d4af37", borderRadius: 20, padding: 24, textAlign: "center", width: "85%" }}>
            <div style={{ fontSize: 50 }}>👑</div>
            <h2 style={{ color: "#d4af37" }}>{popup.win > 0 ? "Congratulations" : "Try Again"}</h2>
            <p style={{ color: "#ccc", margin: "8px 0" }}>Lottery results - {popup.color} • {popup.n} • {popup.bs}</p>
            <h1 style={{ color: "#d4af37" }}>{popup.win > 0 ? `+${popup.win} Coins` : "0 Coins"}</h1>
            <small style={{ color: "#aaa" }}>3 seconds auto close</small>
          </div>
        </div>
      )}
    </div>
  );
}
}

function MatchGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [cols, setCols] = useState(["❓", "❓", "❓"]);
  const [pick, setPick] = useState("red");
  const [msg, setMsg] = useState("Color chuno, 3 me se 2 match = Win");
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    let all = ["🔴", "🟢", "🔵", "🟡"];
    let r = [all[Math.floor(Math.random() * 4)], all[Math.floor(Math.random() * 4)], all[Math.floor(Math.random() * 4)]];
    setCols(r);
    let map = { red: "🔴", green: "🟢", blue: "🔵", yellow: "🟡" };
    let count = r.filter((c) => c === map[pick]).length;
    if (count >= 2) {
      setCoins((c) => c + bet * count);
      setMsg(`🎉 WON! ${count} match +${bet * count}`);
    } else {
      setCoins((c) => c - bet);
      setMsg(`😔 LOST! Sirf ${count} match`);
    }
    addHistory({ id: Date.now(), dice: r, total: count, choice: "MATCH-" + pick, won: count >= 2, profit: bet, amount: bet });
  }
  return (
    <div>
      <div className="dice-area">
        {cols.map((c, i) => (
          <div key={i} className="die" style={{ fontSize: 28 }}>{c}</div>
        ))}
      </div>
      <p className="game-message">{msg}</p>
      <div className="choices color-grid">
        {["red", "green", "blue", "yellow"].map((p) => (
          <button key={p} className={pick === p ? "active" : ""} onClick={() => setPick(p)}><b>{p.toUpperCase()}</b></button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>PLAY 🌈</button>
    </div>
  );
}
 export default function App() {
  const [player, setPlayer] = useState(localStorage.getItem("vip_name") || "");
  const [playerId, setPlayerId] = useState(localStorage.getItem("vip_player_id") || "");
  const [name, setName] = useState("");
  const [coins, setCoins] = useState(1000);
  const [choice, setChoice] = useState("up");
  const [bet, setBet] = useState(50);
  const [dice, setDice] = useState([1, 1]);
  const [rolling, setRolling] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("Choose your prediction");
  const [history, setHistory] = useState([]);
  const [activeGame, setActiveGame] = useState("seven");

  function addHistory(item) {
    setHistory((old) => [item, ...old].slice(0, 20));
  }

  async function request(path, options = {}) {
    const response = await fetch(API + path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Server error");
    }
    return data;
  }

  async function loadPlayer(id) {
    try {
      const data = await request("/api/state?playerId=" + encodeURIComponent(id));
      setCoins(data.player.coins);
      setHistory(data.history || []);
      return true;
    } catch (error) {
      setMessage(error.message);
      return false;
    }
  }

  useEffect(() => {
    if (playerId) {
      loadPlayer(playerId);
    }
  }, [playerId]);

  async function login(e) {
    e.preventDefault();
    if (!name.trim() || loading) return;
    setLoading(true);
    try {
      const data = await request("/api/login", {
        method: "POST",
        body: JSON.stringify({ name: name.trim() })
      });
      setPlayer(name.trim());
      setPlayerId(data.player.id);
      localStorage.setItem("vip_name", name.trim());
      localStorage.setItem("vip_player_id", data.player.id);
      setCoins(data.player.coins);
      setHistory([]);
      setMessage("Welcome to 7 UP DOWN PRO!");
    } catch (error) {
      alert("Login failed: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function play() {
    if (rolling || loading) return;
    const stake = Number(bet);
    if (!Number.isInteger(stake) || stake < 10 || stake > 5000) {
      setMessage("Bet 10 se 5000 coins ke beech rakho.");
      return;
    }
    if (!playerId) {
      setMessage("Please login again.");
      return;
    }
    if (stake > coins) {
      setMessage("Coins kam hain!");
      return;
    }
    setRolling(true);
    setMessage("Connecting to game server...");
    let ticks = 0;
    const animation = setInterval(() => {
      setDice([Math.ceil(Math.random() * 6), Math.ceil(Math.random() * 6)]);
      ticks++;
      if (ticks >= 15) {
        clearInterval(animation);
        finishPlay(stake);
      }
    }, 100);
  }

  async function finishPlay(stake) {
    try {
      const data = await request("/api/play", {
        method: "POST",
        body: JSON.stringify({ playerId, choice, amount: stake })
      });
      const result = data.result;
      setDice(result.dice);
      setCoins(data.player.coins);
      setHistory((old) => [result, ...old].slice(0, 20));
      if (result.won) {
        setMessage(`🎉 YOU WON! +${result.profit} coins`);
      } else {
        setMessage(`😔 YOU LOST! Dice total: ${result.total}`);
      }
    } catch (error) {
      setMessage("Error: " + error.message);
      await loadPlayer(playerId);
    } finally {
      setRolling(false);
    }
  }

  function logout() {
    localStorage.removeItem("vip_name");
    localStorage.removeItem("vip_player_id");
    setPlayer("");
    setPlayerId("");
    setCoins(1000);
    setHistory([]);
    setMessage("Please login");
  }

  if (!player || !playerId) {
    return (
      <main className="login-page">
        <div className="login-card">
          <div className="logo">🎲</div>
          <h1>7 UP DOWN <span>PRO</span></h1>
          <p>WELCOME TO THE GAME</p>
          <form onSubmit={login}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your player name" maxLength={20} />
            <button type="submit" disabled={loading}>
              {loading ? "CONNECTING..." : "ENTER GAME →"}
            </button>
          </form>
          <small>Virtual coins only • No real-money deposits</small>
        </div>
      </main>
    );
  }

  const activeGameData = games.find((g) => g.id === activeGame) || games[0];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">🎲 7 UP <span>DOWN PRO</span></div>
        <div className="wallet">🪙 {coins.toLocaleString("en-IN")}</div>
      </header>
      <section className="welcome">
        <div>
          <small>WELCOME BACK</small>
          <h2>{player} 👋</h2>
          <p>Your server-connected game account</p>
        </div>
        <div className="avatar">👤</div>
      </section>
      <section className="hero">
        <small>PREMIUM GAME ZONE</small>
        <h1>PLAY. PREDICT. WIN.</h1>
        <p>Enjoy games with free virtual coins.</p>
        <div className="hero-emoji">🎲 ✨ 🎲</div>
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>🎮 All Games</h2>
          <span>9 GAMES</span>
        </div>
        <div className="games-grid">
          {games.map((game) => (
            <button
              className={`game-card ${activeGame === game.id ? "selected" : ""}`}
              key={game.id}
              onClick={() => {
                setActiveGame(game.id);
                setMessage("Choose your prediction");
              }}
            >
              <span className="game-icon">{game.icon}</span>
              <b>{game.name}</b>
              <small>{game.tag}</small>
            </button>
          ))}
        </div>
      </section>
      <section className="game-panel">
        <div className="section-heading">
          <h2>{activeGameData.icon} {activeGameData.name.toUpperCase()}</h2>
          <span>{activeGame === "seven" ? "SERVER GAME" : "LIVE GAME"}</span>
        </div>
        {activeGame === "seven" && (
          <>
            <div className="dice-area">
              <div className={`die ${rolling ? "shake" : ""}`}>{dice[0]}</div>
              <div className="plus">+</div>
              <div className={`die ${rolling ? "shake" : ""}`}>{dice[1]}</div>
            </div>
            <p className="game-message">{message}</p>
            <h3>Choose your prediction</h3>
            <div className="choices">
              <button className={choice === "down" ? "active down" : "down"} onClick={() => setChoice("down")} disabled={rolling}>
                <b>7 DOWN</b>
                <small>Total 2–6 · 1:1</small>
              </button>
              <button className={choice === "lucky" ? "active lucky" : "lucky"} onClick={() => setChoice("lucky")} disabled={rolling}>
                <b>LUCKY 7</b>
                <small>Total 7 · 4:1</small>
              </button>
              <button className={choice === "up" ? "active up" : "up"} onClick={() => setChoice("up")} disabled={rolling}>
                <b>7 UP</b>
                <small>Total 8–12 · 1:1</small>
              </button>
            </div>
            <h3>Select your virtual bet</h3>
            <div className="bet-options">
              {[50, 100, 250, 500].map((amount) => (
                <button key={amount} className={bet === amount ? "bet-active" : ""} onClick={() => setBet(amount)} disabled={rolling}>
                  {amount}
                </button>
              ))}
            </div>
            <input className="bet-input" type="number" min="10" max="5000" value={bet} onChange={(e) => setBet(Number(e.target.value))} disabled={rolling} />
            <button className="play-button" onClick={play} disabled={rolling}>
              {rolling ? "ROLLING DICE..." : "ROLL DICE 🎲"}
            </button>
            <small className="demo-note">Server-connected demo • Virtual coins only</small>
          </>
        )}
        {activeGame === "wingo" && <WingoGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} addHistory={addHistory} />}
        {activeGame === "dragon" && <DragonGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} addHistory={addHistory} />}
        {activeGame === "mines" && <MinesGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} addHistory={addHistory} />}
        {activeGame === "chicken" && <ChickenGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} addHistory={addHistory} />}
        {activeGame === "color" && <ColorGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} addHistory={addHistory} />}
        {activeGame === "vortex" && <VortexGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} addHistory={addHistory} />}
        {activeGame === "bigsmall" && <BigSmallGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} addHistory={addHistory} />}
        {activeGame === "match" && <MatchGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} addHistory={addHistory} />}
      </section>
      <section className="section history">
        <div className="section-heading">
          <h2>📜 Recent History</h2>
          <span>LAST 20</span>
        </div>
        {history.length === 0 ? (
          <p className="empty">Your game history will appear here.</p>
        ) : (
          history.map((item) => (
            <div className="history-row" key={item.id}>
              <div>
                <b>{Array.isArray(item.dice) ? item.dice.join(" + ") : item.dice} = {item.total}</b>
                <small>{String(item.choice).toUpperCase()}</small>
              </div>
              <strong className={item.won ? "win" : "loss"}>
                {item.won ? "+" : "-"}
                {item.won ? item.profit : item.amount}
              </strong>
            </div>
          ))
        )}
      </section>
      <footer>
        <b>7 UP DOWN PRO</b>
        <p>Play responsibly • Virtual coins only</p>
        <button onClick={logout}>LOG OUT</button>
      </footer>
    </div>
  );
} 