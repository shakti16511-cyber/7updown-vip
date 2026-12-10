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
        {[50, 100, 250, 500].map((a) => (
          <button key={a} className={bet === a ? "bet-active" : ""} onClick={() => setBet(a)} disabled={disabled}>
            {a}
          </button>
        ))}
      </div>
      <input className="bet-input" type="number" min="10" max="5000" value={bet} onChange={(e) => setBet(Number(e.target.value))} disabled={disabled} />
    </>
  );
}

function WingoGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [num, setNum] = useState("?");
  const [pick, setPick] = useState("red");
  const [msg, setMsg] = useState("Pick Red / Green / Big / Small");
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    const n = Math.floor(Math.random() * 10);
    setNum(n);
    let won = false;
    if (pick === "red" && [1, 3, 7, 9].includes(n)) won = true;
    if (pick === "green" && [2, 4, 6, 8].includes(n)) won = true;
    if (pick === "big" && n >= 5) won = true;
    if (pick === "small" && n < 5) won = true;
    if (won) {
      setCoins((c) => c + bet);
      setMsg(`🎉 WON! Number ${n} +${bet}`);
    } else {
      setCoins((c) => c - bet);
      setMsg(`😔 LOST! Number ${n} -${bet}`);
    }
    addHistory({ id: Date.now(), dice: [n], total: n, choice: "WINGO-" + pick, won, profit: bet, amount: bet });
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
}function MinesGame({ coins, setCoins, bet, setBet, addHistory }) {
  const [mines, setMines] = useState([]);
  const [opened, setOpened] = useState([]);
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState("START dabao, box apne aap khulenge");
  const [multi, setMulti] = useState(1);

  function start() {
    if (running) return;
    if (bet > coins) return setMsg("Coins kam hain!");
    setCoins((c) => c - bet);
    let m = [];
    while (m.length < 3) {
      let r = Math.floor(Math.random() * 25);
      if (!m.includes(r)) m.push(r);
    }
    setMines(m);
    setOpened([]);
    setRunning(true);
    setMulti(1);
    setMsg("Box khul rahe hai...");
    let openedNow = [];
    const timer = setInterval(() => {
      let next = Math.floor(Math.random() * 25);
      if (openedNow.includes(next)) return;
      openedNow.push(next);
      setOpened([...openedNow]);
      if (m.includes(next)) {
        clearInterval(timer);
        setRunning(false);
        setMsg(`💣 BOMB! Game Over -${bet}`);
        addHistory({ id: Date.now(), dice: [next], total: next, choice: "MINES-BOMB", won: false, profit: 0, amount: bet });
        return;
      }
      let nm = 1 + openedNow.length * 0.4;
      setMulti(nm);
      setMsg(`Safe! ${openedNow.length} box - ${nm.toFixed(1)}x`);
      if (openedNow.length >= 8) {
        clearInterval(timer);
        let win = Math.floor(bet * nm);
        setCoins((c) => c + win);
        setMsg(`🎉 8 Safe! Auto Cashout +${win}`);
        setRunning(false);
        addHistory({ id: Date.now(), dice: openedNow, total: 8, choice: "MINES-WIN", won: true, profit: win, amount: bet });
      }
    }, 800);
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
  const [lane, setLane] = useState(5);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);
  const [msg, setMsg] = useState("START dabao, fir AAGE BADHO se cross karo");
  const [step, setStep] = useState(0);
  const [started, setStarted] = useState(false);

  function start() {
    if (bet > coins) return setMsg("Coins kam hain!");
    setCoins((c) => c - bet);
    setLane(5);
    setStep(0);
    setOver(false);
    setWon(false);
    setStarted(true);
    setMsg("Gadi se bach ke cross karo!");
  }

  function next() {
    if (!started || over || won) return;
    let nl = lane - 1;
    setLane(nl);
    setStep((s) => s + 1);
    if (Math.random() < 0.35) {
      setOver(true);
      setMsg(`💥 GADI KE NICHE AA GAYI! Game Over -${bet}`);
      addHistory({ id: Date.now(), dice: [step], total: step, choice: "CHICKEN-LOST", won: false, profit: 0, amount: bet });
      return;
    }
    if (nl <= 0) {
      setWon(true);
      let win = Math.floor(bet * 2);
      setCoins((c) => c + win);
      setMsg(`🎉 ROAD CROSS! +${win}`);
      addHistory({ id: Date.now(), dice: [5], total: 5, choice: "CHICKEN-WIN", won: true, profit: win, amount: bet });
    } else {
      setMsg(`Bach gayi! ${nl} lane baki hai`);
    }
  }

  return (
    <div>
      <p className="game-message">{msg}</p>
      <div className="chicken-road">
        {[0, 1, 2, 3, 4, 5].map((l) => (
          <div key={l} className="chicken-lane">
            {l === 0 && <span>🏁 FINISH</span>}
            {l === 5 && <span>🟢 START</span>}
            {l > 0 && l < 5 && (
              <span className="car" style={{ animationDuration: `${2.5 + l * 0.4}s`, animationDelay: `${l * 0.5}s` }}>
                {l % 2 === 0 ? "🚗" : "🚕"}
              </span>
            )}
            {lane === l && <span className="chicken-player">🐔</span>}
          </div>
        ))}
        <div style={{ textAlign: "center", color: "#fff", padding: 5 }}>Step: {step} | Gadi se bacho</div>
      </div>
      <BetBox bet={bet} setBet={setBet} disabled={started && !over && !won} />
      <button className="play-button" onClick={start}>START 🐔</button>
      <button className="play-button" onClick={next} disabled={!started || over || won} style={{ marginTop: 8, background: "#22c55e" }}>
        AAGE BADHO →
      </button>
      <small className="demo-note">Har NEXT pe murgi ek lane aage. Gadi lagi to Game Over.</small>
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
  const [d1, setD1] = useState("?");
  const [d2, setD2] = useState("?");
  const [pick, setPick] = useState("big");
  const [msg, setMsg] = useState("Big (8-12) ya Small (2-6) chuno");
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    let a = Math.floor(Math.random() * 6) + 1;
    let b = Math.floor(Math.random() * 6) + 1;
    setD1(a); setD2(b);
    let total = a + b;
    let won = (pick === "big" && total >= 8) || (pick === "small" && total <= 6);
    if (won) {
      setCoins((c) => c + bet);
      setMsg(`🎉 WON! Total ${total}`);
    } else {
      setCoins((c) => c - bet);
      setMsg(`😔 LOST! Total ${total}`);
    }
    addHistory({ id: Date.now(), dice: [a, b], total, choice: "BIGSMALL-" + pick, won, profit: bet, amount: bet });
  }
  return (
    <div>
      <div className="dice-area"><div className="die">{d1}</div><div className="plus">+</div><div className="die">{d2}</div></div>
      <p className="game-message">{msg}</p>
      <div className="choices">
        {["big", "small"].map((p) => (
          <button key={p} className={pick === p ? "active" : ""} onClick={() => setPick(p)}><b>{p.toUpperCase()}</b></button>
        ))}
      </div>
      <BetBox bet={bet} setBet={setBet} />
      <button className="play-button" onClick={play}>PLAY 📊</button>
    </div>
  );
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
}   <- Part 2 khatam

export default function App() {   <- Part 3 shuru