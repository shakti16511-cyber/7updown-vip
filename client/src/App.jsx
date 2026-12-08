import React, { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
// --- SOUND ---
const playSound = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    if (type === "dice") { o.frequency.value = 600; o.type = "square"; }
    if (type === "win") { o.frequency.value = 880; o.type = "sine"; }
    if (type === "lose") { o.frequency.value = 200; o.type = "sawtooth"; }
    o.start(); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    o.stop(ctx.currentTime + 0.4);
  } catch(e) {}
};
const playDice = () => playSound("dice");
const playWin = () => playSound("win");
const playLose = () => playSound("lose");
const API = "https://sevenupdown-vip.onrender.com";
const newId = () => "p_" + (crypto.randomUUID ? crypto.randomUUID().replaceAll("-", "") : Math.random().toString(36).slice(2) + Date.now());
const money = n => Number(n || 0).toLocaleString("en-IN");
const faces = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

export default function App() {
  const [playerId] = useState(() => {
    let id = localStorage.getItem("vip_player_id");
    if (!id) { id = newId(); localStorage.setItem("vip_player_id", id); }
    return id;
  });
  const [coins, setCoins] = useState(1000);
  const [rounds, setRounds] = useState(0);
  const [wins, setWins] = useState(0);
  const [history, setHistory] = useState([]);
  const [activity, setActivity] = useState([]);
  const [choice, setChoice] = useState("up");
  const [bet, setBet] = useState(50);
  const [customBet, setCustomBet] = useState("");
  const [dice, setDice] = useState([1, 1]);
  const [rolling, setRolling] = useState(false);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const winRate = rounds ? Math.round((wins / rounds) * 100) : 0;
  const currentBet = customBet === "" ? bet : Number(customBet);
  const potential = choice === "seven" ? currentBet * 4 : currentBet;

  async function loadState() {
    try {
      const r = await fetch(`${API}/api/state?playerId=${encodeURIComponent(playerId)}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not load game.");
      setCoins(d.coins); setRounds(d.rounds); setWins(d.wins); setHistory(d.history || []);
    } catch (e) { setError("Server se connection nahi ho raha. Server start karke dobara try karein."); }
  }
  useEffect(() => {
    loadState();
    const socket = io(API, { transports: ["websocket", "polling"] });
    socket.on("activity:init", items => setActivity(items || []));
    socket.on("round:update", item => setActivity(old => [item, ...old].slice(0, 8)));
    return () => socket.disconnect();
  }, []);

  async function play() {
    if (busy || rolling) return;
    const stake = Number(currentBet);
    if (!Number.isInteger(stake) || stake < 10 || stake > 5000) { setError("Bet 10 se 5000 virtual coins ke beech hona chahiye."); return; }
    if (stake > coins) { setError("Aapke paas itne coins nahi hain."); return; }
    setError(""); setResult(null); setBusy(true); setRolling(true);
    let tick = 0;
    const animation = setInterval(() => {
      setDice([1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]);
      tick++;
      if (tick > 12) clearInterval(animation);
    }, 85);
    try {
      const response = await fetch(`${API}/api/play`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerId, choice, amount: stake })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Round failed.");
      await new Promise(resolve => setTimeout(resolve, 1150));
      clearInterval(animation);
      setDice([data.die1, data.die2]);
      playDice();
      if (data.won) playWin(); else playLose();
      setCoins(data.coins); setRounds(data.rounds); setWins(data.wins);
      setHistory(old => [data, ...old].slice(0, 12));
      setResult(data);
    } catch (e) { clearInterval(animation); setError(e.message); }
    finally { setRolling(false); setBusy(false); }
  }

  const options = [
    { id: "down", title: "7 DOWN", sub: "Total 2–6", icon: "↓", odds: "1:1" },
    { id: "seven", title: "LUCKY 7", sub: "Total exactly 7", icon: "✦", odds: "4:1" },
    { id: "up", title: "7 UP", sub: "Total 8–12", icon: "↑", odds: "1:1" }
  ];

  return <main className="shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark">7</div><div><b>UP DOWN <span>VIP</span></b><small>THE DICE CLUB</small></div></div>
      <div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div>
    </header>

    <section className="hero">
      <div className="eyebrow"><i /> LIVE DICE TABLE <i /></div>
      <h1>FEEL THE <em>THRILL.</em></h1>
      <p>Pick your side. Roll the dice. Test your luck.</p>
      <div className="table-glow">
        <div className={`dice ${rolling ? "shaking" : ""}`}>{faces[dice[0]-1]}</div>
        <div className="dice-separator">+</div>
        <div className={`dice ${rolling ? "shaking delay" : ""}`}>{faces[dice[1]-1]}</div>
      </div>
      <div className="roll-total">{rolling ? "ROLLING..." : result ? `TOTAL ${result.total}` : "PLACE YOUR BET"}</div>
      {result && <div className={`result-pill ${result.won ? "win" : "lose"}`}>{result.won ? `YOU WON +${money(result.profit)} COINS` : `YOU LOST ${money(Math.abs(result.profit))} COINS`}</div>}
    </section>

    <section className="game-panel">
      <div className="section-head"><div><span className="gold-label">01 / SELECT YOUR SIDE</span><h2>Choose an outcome</h2></div><span className="fair-tag">SERVER ROLLED</span></div>
      <div className="choices">
        {options.map(o => <button key={o.id} onClick={() => setChoice(o.id)} className={`choice ${choice === o.id ? "selected" : ""}`}>
          <span className="choice-icon">{o.icon}</span><b>{o.title}</b><small>{o.sub}</small><span className="odds">PAYOUT {o.odds}</span>
        </button>)}
      </div>
      <div className="bet-head"><div><span className="gold-label">02 / YOUR STAKE</span><h2>Set your bet</h2></div><span className="bet-limit">MIN 10 · MAX 5,000</span></div>
      <div className="bet-controls">
        {[50, 100, 250, 500].map(n => <button key={n} onClick={() => {setBet(n);setCustomBet("");}} className={`chip ${currentBet === n ? "active" : ""}`}>{n}</button>)}
        <input aria-label="Custom virtual coin bet" type="number" min="10" max="5000" placeholder="Custom" value={customBet} onChange={e => setCustomBet(e.target.value)} />
      </div>
      <div className="estimate"><span>Potential profit</span><b>◈ {money(potential)}</b></div>
      {error && <div className="error">{error}</div>}
      <button className="play-button" disabled={busy || rolling} onClick={play}>{busy ? "ROLLING THE DICE..." : "ROLL DICE  →"}</button>
      <p className="disclaimer">For entertainment only · Virtual coins have no cash value</p>
    </section>

    <section className="stats">
      <div><small>ROUNDS PLAYED</small><b>{rounds}</b></div><div><small>ROUNDS WON</small><b>{wins}</b></div><div><small>WIN RATE</small><b>{winRate}%</b></div>
    </section>

    <section className="lower-grid">
      <div className="list-panel"><div className="section-head"><div><span className="gold-label">YOUR ACTIVITY</span><h2>Recent rounds</h2></div></div>
        {history.length ? history.slice(0, 7).map((h, i) => <div className="history-row" key={h.id || i}><div className={`mini-dice ${h.won ? "good" : "bad"}`}>{h.total}</div><div className="history-info"><b>{h.choice === "seven" ? "Lucky 7" : h.choice === "up" ? "7 Up" : "7 Down"}</b><small>{new Date(h.createdAt).toLocaleString()}</small></div><strong className={h.won ? "positive" : "negative"}>{h.won ? "+" : "−"}{money(Math.abs(h.profit))}</strong></div>) : <div className="empty">Your rounds will appear here.</div>}
      </div>
      <div className="list-panel activity-panel"><div className="section-head"><div><span className="gold-label">COMMUNITY</span><h2>Live activity</h2></div><span className="live-dot">● LIVE</span></div>
        {activity.length ? activity.slice(0, 7).map((a, i) => <div className="activity-row" key={a.id || i}><span className="avatar">♟</span><div><b>{a.playerTag || "Player"}</b><small>Rolled total {a.total}</small></div><span className={a.won ? "positive" : "muted"}>{a.result === "seven" ? "LUCKY 7" : a.result.toUpperCase()}</span></div>) : <div className="empty">Waiting for activity…</div>}
      </div>
    </section>
    <footer><div className="brand small-brand"><div className="brand-mark">7</div><b>UP DOWN <span>VIP</span></b></div><p>Demo game · Virtual coins only · Play responsibly</p><small>© {new Date().getFullYear()} 7 UP DOWN VIP</small></footer>
  </main>;
  <div style={{textAlign:"center", padding:"14px", fontWeight:"900", letterSpacing:"6px", color:"#FFD700", fontSize:"20px"}}>SHAKTI</div>
}
