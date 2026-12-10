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

// ---------- WINGO ----------
function WingoGame({ coins, setCoins, bet, setBet }) {
  const [num, setNum] = useState(5);
  const [pick, setPick] = useState("red");
  const [msg, setMsg] = useState("Pick Red / Green / Big / Small");
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    const n = Math.floor(Math.random() * 10);
    setNum(n);
    let won = false;
    if (pick === "red" && [1,3,7,9].includes(n)) won = true;
    if (pick === "green" && [2,4,6,8].includes(n)) won = true;
    if (pick === "big" && n >= 5) won = true;
    if (pick === "small" && n < 5) won = true;
    if (n === 0 && pick === "green") won = true;
    if (n === 5 && pick === "red") won = true;
    if (won) { setCoins(c => c + bet); setMsg(`🎉 WON! Number ${n} aaya +${bet}`); }
    else { setCoins(c => c - bet); setMsg(`😔 LOST! Number ${n} aaya -${bet}`); }
  }
  return <div>
    <div className="dice-area"><div className="die" style={{fontSize:32}}>{num}</div></div>
    <p className="game-message">{msg}</p>
    <div className="choices">{["red","green","big","small"].map(p => <button key={p} className={pick===p?"active":""} onClick={()=>setPick(p)}><b>{p.toUpperCase()}</b></button>)}</div>
    <BetBox bet={bet} setBet={setBet} />
    <button className="play-button" onClick={play}>PLAY WINGO 🎯</button>
  </div>;
}

// ---------- DRAGON TIGER ----------
function DragonGame({ coins, setCoins, bet, setBet }) {
  const [d, setD] = useState(5); const [t, setT] = useState(5);
  const [pick, setPick] = useState("dragon"); const [msg, setMsg] = useState("Dragon ya Tiger chuno");
  function play() {
    if (bet > coins) return setMsg("Coins kam hain!");
    const a = Math.floor(Math.random()*13)+1, b = Math.floor(Math.random()*13)+1;
    setD(a); setT(b);
    let won = (pick==="dragon" && a>b) || (pick==="tiger" && b>a) || (pick==="tie" && a===b);
    if (won) { setCoins(c=>c + (pick==="tie"? bet*4 : bet)); setMsg(`🎉 WON! Dragon ${a} - Tiger ${b}`); }
    else { setCoins(c=>c-bet); setMsg(`😔 LOST! Dragon ${a} - Tiger ${b}`); }
  }
  return <div>
    <div className="dice-area"><div className="die">{d}</div><div className="plus">VS</div><div className="die">{t}</div></div>
    <p className="game-message">{msg}</p>
    <div className="choices">{["dragon","tiger","tie"].map(p => <button key={p} className={pick===p?"active":""} onClick={()=>setPick(p)}><b>{p.toUpperCase()}</b></button>)}</div>
    <BetBox bet={bet} setBet={setBet} />
    <button className="play-button" onClick={play}>PLAY 🐉</button>
  </div>;
}

// ---------- MINES ----------
function MinesGame({ coins, setCoins, bet, setBet }) {
  const [mines, setMines] = useState([]); const [opened, setOpened] = useState([]); const [over, setOver] = useState(false); const [msg, setMsg] = useState("Start karke box kholo");
  function start() {
    if (bet > coins) return setMsg("Coins kam hain!");
    let m=[]; while(m.length<3){ let r=Math.floor(Math.random()*25); if(!m.includes(r)) m.push(r); }
    setMines(m); setOpened([]); setOver(false); setMsg("3 bomb chhupe hai, bach ke kholo");
  }
  function open(i) {
    if (over || opened.includes(i)) return;
    if (mines.includes(i)) { setOver(true); setCoins(c=>c-bet); setMsg("💣 BOMB! -"+bet); setOpened([...opened, i]); }
    else { let n=[...opened, i]; setOpened(n); setMsg(`Safe! ${n.length} box khule - Cashout kar lo`); }
  }
  function cashout() { if (opened.length===0 || over) return; let win = Math.floor(bet * (1 + opened.length*0.4)); setCoins(c=>c+win); setMsg(`🎉 CASHOUT +${win}`); setOver(true); }
  return <div>
    <p className="game-message">{msg}</p>
    <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:6}}>
      {Array.from({length:25}).map((_,i) => <button key={i} onClick={()=>open(i)} style={{padding:12,borderRadius:8,background: opened.includes(i) ? (mines.includes(i)?"#ff4444":"#22c55e") : "#1e293b",color:"#fff",fontSize:18}}>{opened.includes(i) ? (mines.includes(i)?"💣":"💎") : "?"}</button>)}
    </div>
    <BetBox bet={bet} setBet={setBet} />
    <button className="play-button" onClick={start}>START MINES 💣</button>
    <button className="play-button" onClick={cashout} style={{marginTop:8,background:"#22c55e"}}>CASHOUT</button>
  </div>;
}

// ---------- CHICKEN ROAD ----------
function ChickenGame({ coins, setCoins, bet, setBet }) {
  const [step, setStep] = useState(0); const [over, setOver] = useState(false); const [msg, setMsg] = useState("Chicken ko aage bhejo");
  function start() { if (bet>coins) return setMsg("Coins kam hain!"); setStep(0); setOver(false); setMsg("Ab NEXT dabao"); }
  function next() {
    if (over) return;
    if (Math.random()<0.25) { setOver(true); setCoins(c=>c-bet); setMsg("🐔 Pakdi gayi! -"+bet); }
    else { setStep(s=>s+1); setMsg(`Step ${step+1} ho gaya! Multiplier ${(1+(step+1)*0.5).toFixed(1)}x`); }
  }
  function cashout() { if(step===0||over) return; let win=Math.floor(bet*(1+step*0.5)); setCoins(c=>c+win); setMsg(`🎉 CASHOUT +${win}`); setOver(true); }
  return <div>
    <p className="game-message">{msg}</p>
    <div style={{fontSize:40,textAlign:"center"}}>{"🐔"+"—".repeat(step)+"🏁"}</div>
    <p style={{textAlign:"center"}}>Step: {step} | Multiplier: {(1+step*0.5).toFixed(1)}x</p>
    <BetBox bet={bet} setBet={setBet} />
    <button className="play-button" onClick={start}>START 🐔</button>
    <button className="play-button" onClick={next} style={{marginTop:8}}>NEXT STEP →</button>
    <button className="play-button" onClick={cashout} style={{marginTop:8,background:"#22c55e"}}>CASHOUT</button>
  </div>;
}

// ---------- COLOR PREDICTION ----------
function ColorGame({ coins, setCoins, bet, setBet }) {
  const [col, setCol] = useState("🔴"); const [pick, setPick] = useState("red"); const [msg, setMsg] = useState("Color chuno");
  function play() {
    if (bet>coins) return setMsg("Coins kam hain!");
    let cols=["red","green","violet"]; let r=cols[Math.floor(Math.random()*3)];
    setCol(r==="red"?"🔴":r==="green"?"🟢":"🟣");
    if (r===pick) { setCoins(c=>c+bet); setMsg(`🎉 WON! ${r} aaya +${bet}`); } else { setCoins(c=>c-bet); setMsg(`😔 LOST! ${r} aaya -${bet}`); }
  }
  return <div>
    <div className="dice-area"><div className="die" style={{fontSize:32}}>{col}</div></div>
    <p className="game-message">{msg}</p>
    <div className="choices">{["red","green","violet"].map(p => <button key={p} className={pick===p?"active":""} onClick={()=>setPick(p)}><b>{p.toUpperCase()}</b></button>)}</div>
    <BetBox bet={bet} setBet={setBet} />
    <button className="play-button" onClick={play}>PLAY 🎨</button>
  </div>;
}

// ---------- VORTEX ----------
function VortexGame({ coins, setCoins, bet, setBet }) {
  const [n, setN] = useState(0); const [pick, setPick] = useState("even"); const [msg, setMsg] = useState("Even / Odd chuno");
  function play() {
    if (bet>coins) return setMsg("Coins kam hain!");
    let r=Math.floor(Math.random()*10); setN(r);
    let won=(pick==="even" && r%2===0) || (pick==="odd" && r%2===1);
    if (won){ setCoins(c=>c+bet); setMsg(`🎉 WON! ${r} aaya`); } else { setCoins(c=>c-bet); setMsg(`😔 LOST! ${r} aaya`); }
  }
  return <div>
    <div className="dice-area"><div className="die" style={{fontSize:32}}>🌀 {n}</div></div>
    <p className="game-message">{msg}</p>
    <div className="choices">{["even","odd"].map(p => <button key={p} className={pick===p?"active":""} onClick={()=>setPick(p)}><b>{p.toUpperCase()}</b></button>)}</div>
    <BetBox bet={bet} setBet={setBet} />
    <button className="play-button" onClick={play}>SPIN VORTEX 🌀</button>
  </div>;
}

// ---------- BIG SMALL ----------
function BigSmallGame({ coins, setCoins, bet, setBet }) {
  const [d1, setD1] = useState(1); const [d2, setD2] = useState(1); const [pick, setPick] = useState("big"); const [msg, setMsg] = useState("Big (8-12) ya Small (2-6) chuno");
  function play() {
    if (bet>coins) return setMsg("Coins kam hain!");
    let a=Math.floor(Math.random()*6)+1, b=Math.floor(Math.random()*6)+1; setD1(a); setD2(b);
    let total=a+b; let won=(pick==="big" && total>=8) || (pick==="small" && total<=6);
    if (won){ setCoins(c=>c+bet); setMsg(`🎉 WON! Total ${total}`); } else { setCoins(c=>c-bet); setMsg(`😔 LOST! Total ${total}`); }
  }
  return <div>
    <div className="dice-area"><div className="die">{d1}</div><div className="plus">+</div><div className="die">{d2}</div></div>
    <p className="game-message">{msg}</p>
    <div className="choices">{["big","small"].map(p => <button key={p} className={pick===p?"active":""} onClick={()=>setPick(p)}><b>{p.toUpperCase()}</b></button>)}</div>
    <BetBox bet={bet} setBet={setBet} />
    <button className="play-button" onClick={play}>PLAY 📊</button>
  </div>;
}

// ---------- COLOR MATCH ----------
function MatchGame({ coins, setCoins, bet, setBet }) {
  const [cols, setCols] = useState(["❓","❓","❓"]); const [pick, setPick] = useState("red"); const [msg, setMsg] = useState("Color chuno, 3 me se 2 match hone pe win");
  function play() {
    if (bet>coins) return setMsg("Coins kam hain!");
    let all=["🔴","🟢","🔵","🟡"]; let r=[all[Math.floor(Math.random()*4)],all[Math.floor(Math.random()*4)],all[Math.floor(Math.random()*4)]];
    setCols(r);
    let map={red:"🔴",green:"🟢",blue:"🔵",yellow:"🟡"};
    let count=r.filter(c=>c===map[pick]).length;
    if (count>=2){ setCoins(c=>c+bet*count); setMsg(`🎉 WON! ${count} baar match +${bet*count}`); } else { setCoins(c=>c-bet); setMsg(`😔 LOST! Sirf ${count} match`); }
  }
  return <div>
    <div className="dice-area">{cols.map((c,i)=><div key={i} className="die" style={{fontSize:28}}>{c}</div>)}</div>
    <p className="game-message">{msg}</p>
    <div className="choices">{["red","green","blue","yellow"].map(p => <button key={p} className={pick===p?"active":""} onClick={()=>setPick(p)}><b>{p.toUpperCase()}</b></button>)}</div>
    <BetBox bet={bet} setBet={setBet} />
    <button className="play-button" onClick={play}>PLAY 🌈</button>
  </div>;
}

function BetBox({ bet, setBet }) {
  return <>
    <h3>Select your virtual bet</h3>
    <div className="bet-options">{[50,100,250,500].map(a => <button key={a} className={bet===a?"bet-active":""} onClick={()=>setBet(a)}>{a}</button>)}</div>
    <input className="bet-input" type="number" min="10" max="5000" value={bet} onChange={e=>setBet(Number(e.target.value))} />
  </>;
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

  async function request(path, options = {}) {
    const response = await fetch(API + path, { ...options, headers: { "Content-Type": "application/json", ...(options.headers || {}) } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Server error");
    return data;
  }
  async function loadPlayer(id) {
    try { const data = await request("/api/state?playerId=" + encodeURIComponent(id)); setCoins(data.player.coins); setHistory(data.history || []); return true; }
    catch (error) { setMessage(error.message); return false; }
  }
  useEffect(() => { if (playerId) loadPlayer(playerId); }, [playerId]);
  async function login(e) {
    e.preventDefault(); if (!name.trim() || loading) return; setLoading(true);
    try {
      const data = await request("/api/login", { method: "POST", body: JSON.stringify({ name: name.trim() }) });
      setPlayer(name.trim()); setPlayerId(data.player.id);
      localStorage.setItem("vip_name", name.trim()); localStorage.setItem("vip_player_id", data.player.id);
      setCoins(data.player.coins); setHistory([]); setMessage("Welcome to 7 UP DOWN PRO!");
    } catch (error) { alert("Login failed: " + error.message); } finally { setLoading(false); }
  }
  async function play() {
    if (rolling || loading) return; const stake = Number(bet);
    if (!Number.isInteger(stake) || stake < 10 || stake > 5000) { setMessage("Bet 10 se 5000 coins ke beech rakho."); return; }
    if (!playerId) { setMessage("Please login again."); return; }
    if (stake > coins) { setMessage("Coins kam hain!"); return; }
    setRolling(true); setMessage("Connecting to game server...");
    let ticks = 0;
    const animation = setInterval(() => { setDice([Math.ceil(Math.random()*6), Math.ceil(Math.random()*6)]); ticks++; if (ticks>=15){ clearInterval(animation); finishPlay(stake); } }, 100);
  }
  async function finishPlay(stake) {
    try {
      const data = await request("/api/play", { method: "POST", body: JSON.stringify({ playerId, choice, amount: stake }) });
      const result = data.result; setDice(result.dice); setCoins(data.player.coins); setHistory(old => [result, ...old].slice(0,20));
      if (result.won) setMessage(`🎉 YOU WON! +${result.profit} coins`); else setMessage(`😔 YOU LOST! Dice total: ${result.total}`);
    } catch (error) { setMessage("Error: " + error.message); await loadPlayer(playerId); } finally { setRolling(false); }
  }
  function logout() { localStorage.removeItem("vip_name"); localStorage.removeItem("vip_player_id"); setPlayer(""); setPlayerId(""); setCoins(1000); setHistory([]); setMessage("Please login"); }

  if (!player || !playerId) {
    return (<main className="login-page"><div className="login-card"><div className="logo">🎲</div><h1>7 UP DOWN <span>PRO</span></h1><p>WELCOME TO THE GAME</p><form onSubmit={login}><input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter your player name" maxLength={20} /><button type="submit" disabled={loading}>{loading ? "CONNECTING..." : "ENTER GAME →"}</button></form><small>Virtual coins only • No real-money deposits</small></div></main>);
  }

  const activeGameData = games.find(g => g.id === activeGame) || games[0];

  return (
    <div className="app">
      <header className="topbar"><div className="brand">🎲 7 UP <span>DOWN PRO</span></div><div className="wallet">🪙 {coins.toLocaleString("en-IN")}</div></header>
      <section className="welcome"><div><small>WELCOME BACK</small><h2>{player} 👋</h2><p>Your server-connected game account</p></div><div className="avatar">👤</div></section>
      <section className="hero"><small>PREMIUM GAME ZONE</small><h1>PLAY. PREDICT. WIN.</h1><p>Enjoy games with free virtual coins.</p><div className="hero-emoji">🎲 ✨ 🎲</div></section>
      <section className="section">
        <div className="section-heading"><h2>🎮 All Games</h2><span>9 GAMES</span></div>
        <div className="games-grid">{games.map(game => (<button className={`game-card ${activeGame===game.id?"selected":""}`} key={game.id} onClick={()=>{ setActiveGame(game.id); setMessage("Choose your prediction"); }}><span className="game-icon">{game.icon}</span><b>{game.name}</b><small>{game.tag}</small></button>))}</div>
      </section>

      <section className="game-panel">
        <div className="section-heading"><h2>{activeGameData.icon} {activeGameData.name.toUpperCase()}</h2><span>{activeGame==="seven"?"SERVER GAME":"LIVE GAME"}</span></div>

        {activeGame==="seven" && (<>
          <div className="dice-area"><div className={`die ${rolling?"shake":""}`}>{dice[0]}</div><div className="plus">+</div><div className={`die ${rolling?"shake":""}`}>{dice[1]}</div></div>
          <p className="game-message">{message}</p>
          <h3>Choose your prediction</h3>
          <div className="choices">
            <button className={choice==="down"?"active down":"down"} onClick={()=>setChoice("down")} disabled={rolling}><b>7 DOWN</b><small>Total 2–6 · 1:1</small></button>
            <button className={choice==="lucky"?"active lucky":"lucky"} onClick={()=>setChoice("lucky")} disabled={rolling}><b>LUCKY 7</b><small>Total 7 · 4:1</small></button>
            <button className={choice==="up"?"active up":"up"} onClick={()=>setChoice("up")} disabled={rolling}><b>7 UP</b><small>Total 8–12 · 1:1</small></button>
          </div>
          <h3>Select your virtual bet</h3>
          <div className="bet-options">{[50,100,250,500].map(amount => <button key={amount} className={bet===amount?"bet-active":""} onClick={()=>setBet(amount)} disabled={rolling}>{amount}</button>)}</div>
          <input className="bet-input" type="number" min="10" max="5000" value={bet} onChange={e=>setBet(Number(e.target.value))} disabled={rolling} />
          <button className="play-button" onClick={play} disabled={rolling}>{rolling?"ROLLING DICE...":"ROLL DICE 🎲"}</button>
          <small className="demo-note">Server-connected demo • Virtual coins only</small>
        </>)}

        {activeGame==="wingo" && <WingoGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} />}
        {activeGame==="dragon" && <DragonGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} />}
        {activeGame==="mines" && <MinesGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} />}
        {activeGame==="chicken" && <ChickenGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} />}
        {activeGame==="color" && <ColorGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} />}
        {activeGame==="vortex" && <VortexGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} />}
        {activeGame==="bigsmall" && <BigSmallGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} />}
        {activeGame==="match" && <MatchGame coins={coins} setCoins={setCoins} bet={bet} setBet={setBet} />}
      </section>

      <section className="section history"><div className="section-heading"><h2>📜 Recent History</h2><span>LAST 20</span></div>
        {history.length===0 ? <p className="empty">Your game history will appear here.</p> : history.map(item => (<div className="history-row" key={item.id}><div><b>{Array.isArray(item.dice)?item.dice.join(" + "):item.dice} = {item.total}</b><small>{item.choice.toUpperCase()}</small></div><strong className={item.won?"win":"loss"}>{item.won?"+":"-"}{item.won?item.profit:item.amount}</strong></div>))}
      </section>
      <footer><b>7 UP DOWN PRO</b><p>Play responsibly • Virtual coins only</p><button onClick={logout}>LOG OUT</button></footer>
    </div>
  );
}


               
