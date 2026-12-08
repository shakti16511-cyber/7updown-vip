import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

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
  const [screen, setScreen] = useState("login");
  const [mobile, setMobile] = useState("");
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
  const [colorChoice, setColorChoice] = useState("Red");
  const [colorResult, setColorResult] = useState("?");
  const [colorMsg, setColorMsg] = useState("Color Chuno Aur Jeeto!");
  // MINES
  const [mines, setMines] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [minesOver, setMinesOver] = useState(false);
  const [minesWin, setMinesWin] = useState(0);
  const [minesMsg, setMinesMsg] = useState("Bet lagake START dabao");
  // COLOUR MATCHING
  const [matchWord, setMatchWord] = useState("RED");
  const [matchColor, setMatchColor] = useState("blue");
  const [matchMsg, setMatchMsg] = useState("Sahi Colour Pe Click Karo!");
  const [matchScore, setMatchScore] = useState(0);
// 5 NEW GAMES
const [wingoNum, setWingoNum] = useState("?");
const [wingoMsg, setWingoMsg] = useState("Number Chuno!");
const [wingoChoice, setWingoChoice] = useState(5);
const [chickenPos, setChickenPos] = useState(0);
const [chickenOver, setChickenOver] = useState(false);
const [chickenMsg, setChickenMsg] = useState("START dabake murgi ko aage bhejo");
const [vortexMsg, setVortexMsg] = useState("SPIN dabao aur jeeto!");
const [vortexResult, setVortexResult] = useState("🌀");
const [dtDragon, setDtDragon] = useState("?");
const [dtTiger, setDtTiger] = useState("?");
const [dtMsg, setDtMsg] = useState("Dragon ya Tiger chuno!");
const [dtChoice, setDtChoice] = useState("Dragon");
const [bsDice, setBsDice] = useState([1,1]);
const [bsMsg, setBsMsg] = useState("BIG ya SMALL chuno!");
const [bsChoice, setBsChoice] = useState("BIG");
  const winRate = rounds ? Math.round((wins / rounds) * 100) : 0;
  const currentBet = customBet === "" ? bet : Number(customBet);
  const potential = choice === "seven" ? currentBet * 4 : currentBet;

  async function loadState() {
    try {
      const r = await fetch(`${API}/api/state?playerId=${encodeURIComponent(playerId)}`);
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Could not load game.");
      setCoins(d.coins); setRounds(d.rounds); setWins(d.wins); setHistory(d.history || []);
    } catch (e) { setError("Server se connection nahi ho raha."); }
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
    if (!Number.isInteger(stake) || stake < 10 || stake > 5000) { setError("Bet 10 se 5000 ke beech hona chahiye."); return; }
    if (stake > coins) { setError("Aapke paas itne coins nahi hain."); return; }
    setError(""); setResult(null); setBusy(true); setRolling(true);
    let tick = 0;
    const animation = setInterval(() => {
      setDice([1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]);
      tick++; if (tick > 12) clearInterval(animation);
    }, 85);
    try {
      const response = await fetch(`${API}/api/play`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ playerId, choice, amount: stake }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Round failed.");
      await new Promise(resolve => setTimeout(resolve, 1150));
      clearInterval(animation);
      setDice([data.die1, data.die2]); playDice();
      if (data.won) playWin(); else playLose();
      setCoins(data.coins); setRounds(data.rounds); setWins(data.wins);
      setHistory(old => [data, ...old].slice(0, 12)); setResult(data);
    } catch (e) { clearInterval(animation); setError(e.message); }
    finally { setRolling(false); setBusy(false); }
  }

  const playColor = () => {
    if (currentBet > coins) { setColorMsg("Coins Khatam! Bonus Lo"); return; }
    const colors = ["Red", "Green", "Blue"];
    const res = colors[Math.floor(Math.random() * 3)];
    setColorResult(res);
    if (res === colorChoice) { setCoins(c => c + currentBet * 2); setColorMsg(`🎉 JEET GAYE! ${res} Aaya +${currentBet*2} Coins`); playWin(); }
    else { setCoins(c => c - currentBet); setColorMsg(`💔 HAAR GAYE! ${res} Aaya -${currentBet} Coins`); playLose(); }
  };

  // MINES LOGIC
  const startMines = () => {
    if (currentBet > coins) { setMinesMsg("Coins Khatam!"); return; }
    setCoins(c => c - currentBet);
    const arr = Array.from({length:25}, (_,i)=>i);
    const bombIdx = [];
    while (bombIdx.length < 3) { const r = Math.floor(Math.random()*25); if(!bombIdx.includes(r)) bombIdx.push(r); }
    setMines(bombIdx); setRevealed([]); setMinesOver(false); setMinesWin(0); setMinesMsg("Koi ek box kholo! Bomb se bacho!");
  };
  const clickMine = (idx) => {
    if (minesOver || mines.length===0) return;
    if (revealed.includes(idx)) return;
    if (mines.includes(idx)) {
      setRevealed([...revealed, idx]); setMinesOver(true); setMinesMsg(`💥 BOMB! Haar Gaye -${currentBet} Coins`); playLose();
      setRevealed([...Array(25).keys()]);
    } else {
      const newRev = [...revealed, idx];
      setRevealed(newRev);
      const winAmt = Math.floor(currentBet * 0.4 * newRev.length);
      setMinesWin(winAmt);
      setMinesMsg(`✅ Safe! Abhi tak +${winAmt} Coins - Cashout kar lo ya aage khelo`);
      playWin();
    }
  };
  const cashoutMines = () => {
    if (minesOver || revealed.length===0) return;
    setCoins(c => c + currentBet + minesWin);
    setMinesMsg(`🎉 Cashout! +${currentBet + minesWin} Coins Mil Gaye`);
    setMinesOver(true);
  };

  // COLOUR MATCHING LOGIC
  const newMatchRound = () => {
    const words = ["RED","GREEN","BLUE","YELLOW"];
    const cols = ["red","green","blue","orange"];
    const w = words[Math.floor(Math.random()*words.length)];
    const col = cols[Math.floor(Math.random()*cols.length)];
    setMatchWord(w); setMatchColor(col); setMatchMsg("Is word ka COLOUR kya hai? Sahi colour dabao!");
  };
  const checkMatch = (picked) => {
    const wordToColor = { "RED":"red", "GREEN":"green", "BLUE":"blue", "YELLOW":"orange" };
    const correct = wordToColor[matchWord];
    if (picked === correct) {
      setCoins(c=>c+20); setMatchScore(s=>s+1); setMatchMsg(`🎉 Sahi! +20 Coins - Score: ${matchScore+1}`);
      playWin(); setTimeout(newMatchRound, 600);
    } else {
      setCoins(c=>Math.max(0,c-10)); setMatchMsg(`💔 Galat! Sahi colour ${correct} tha -10 Coins`); playLose(); setTimeout(newMatchRound, 600);
    }
  };
  useEffect(()=>{ newMatchRound(); },[]);
// WINGO
const playWingo = () => {
  if (currentBet > coins) { setWingoMsg("Coins Khatam!"); return; }
  const n = Math.floor(Math.random()*10);
  setWingoNum(n);
  if (n === wingoChoice) { setCoins(c=>c+currentBet*8); setWingoMsg(`🎉 JACKPOT! ${n} Aaya +${currentBet*8}`); playWin(); }
  else { setCoins(c=>c-currentBet); setWingoMsg(`💔 Haar Gaye! ${n} Aaya -${currentBet}`); playLose(); }
};
// CHICKEN ROAD
const startChicken = () => {
  if (currentBet > coins) { setChickenMsg("Coins Khatam!"); return; }
  setCoins(c=>c-currentBet); setChickenPos(0); setChickenOver(false); setChickenMsg("Aage badho! Trap se bacho!");
};
const moveChicken = () => {
  if (chickenOver || chickenPos===0 && false) {}
  if (chickenPos >= 5) return;
  const trap = Math.random() < 0.25;
  if (trap) { setChickenOver(true); setChickenMsg(`💥 Trap! Murgi gayi -${currentBet}`); playLose(); }
  else { const np = chickenPos+1; setChickenPos(np); setChickenMsg(`🐔 Aage badh gayi! Step ${np}/5 - Cashout kar lo ya aage jao`); playWin(); if(np===5){ setCoins(c=>c+currentBet*3); setChickenMsg(`🎉 WIN! Murgi pahuch gayi +${currentBet*3}`); setChickenOver(true); } }
};
const cashoutChicken = () => {
  if (chickenOver || chickenPos===0) return;
  const winAmt = currentBet + chickenPos*20;
  setCoins(c=>c+winAmt); setChickenMsg(`🎉 Cashout! +${winAmt} Coins`); setChickenOver(true);
};
// VORTEX
const spinVortex = () => {
  if (currentBet > coins) { setVortexMsg("Coins Khatam!"); return; }
  const items = ["🎁","💎","🪙","🔥","💣","⭐","🎉","❌"];
  const r = items[Math.floor(Math.random()*items.length)];
  setVortexResult(r);
  if (r==="💣"||r==="❌") { setCoins(c=>c-currentBet); setVortexMsg(`💔 Haar Gaye! ${r} Aaya -${currentBet}`); playLose(); }
  else { const winAmt = r==="💎" ? currentBet*5 : r==="🎉" ? currentBet*3 : currentBet*2; setCoins(c=>c+winAmt); setVortexMsg(`🎉 Jeet Gaye! ${r} Aaya +${winAmt}`); playWin(); }
};
// DRAGON TIGER
const playDT = () => {
  if (currentBet > coins) { setDtMsg("Coins Khatam!"); return; }
  const d = Math.floor(Math.random()*13)+1; const t = Math.floor(Math.random()*13)+1;
  setDtDragon(d); setDtTiger(t);
  const winner = d>t ? "Dragon" : t>d ? "Tiger" : "Tie";
  if (winner===dtChoice) { setCoins(c=>c+currentBet*2); setDtMsg(`🎉 Jeet Gaye! Dragon ${d} - Tiger ${t} +${currentBet*2}`); playWin(); }
  else if (winner==="Tie") { setDtMsg(`🤝 Tie! Dragon ${d} - Tiger ${t} Paisa Wapas`); }
  else { setCoins(c=>c-currentBet); setDtMsg(`💔 Haar Gaye! Dragon ${d} - Tiger ${t} -${currentBet}`); playLose(); }
};
// BIG SMALL
const playBS = () => {
  if (currentBet > coins) { setBsMsg("Coins Khatam!"); return; }
  const d1 = Math.floor(Math.random()*6)+1; const d2 = Math.floor(Math.random()*6)+1;
  const total = d1+d2; setBsDice([d1,d2]);
  const res = total>=7 ? "BIG" : "SMALL";
  if (res===bsChoice) { setCoins(c=>c+currentBet*2); setBsMsg(`🎉 Jeet Gaye! Total ${total} - ${res} +${currentBet*2}`); playWin(); }
  else { setCoins(c=>c-currentBet); setBsMsg(`💔 Haar Gaye! Total ${total} - ${res} -${currentBet}`); playLose(); }
};total} - ${res} +${currentBet*2}`); playWin(); }
  else { setCoins(c=>c-currentBet); setBsMs
    { id: "down", title: "7 DOWN", sub: "Total 2–6", icon: "↓", odds: "1:1" },
    { id: "seven", title: "LUCKY 7", sub: "Total exactly 7", icon: "✦", odds: "4:1" },
    { id: "up", title: "7 UP", sub: "Total 8–12", icon: "↑", odds: "1:1" }
  ];

  if (screen === "login") {
    return (
      <main className="shell" style={{display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"100vh", textAlign:"center", padding:20}}>
        <div style={{fontSize:70}}>🎲</div>
        <h1 style={{fontSize:38, margin:"10px 0", color:"#FFD700", lineHeight:1}}>7 UP DOWN<br/>PRO</h1>
        <p style={{opacity:0.8}}>India Ka No.1 Coins Game • 100% Free • SHAKTI</p>
        <div style={{background:"#1e1e30", padding:20, borderRadius:20, width:"100%", maxWidth:340, marginTop:10}}>
          <input value={mobile} onChange={e=>setMobile(e.target.value)} placeholder="📱 Mobile Number Daalo" style={{padding:14, width:"100%", boxSizing:"border-box", borderRadius:12, border:"1px solid #444", background:"#0f0f1a", color:"white", fontSize:16}} />
          <button onClick={()=>setScreen("home")} className="play-button" style={{marginTop:12}}>LOGIN & PLAY 🚀</button>
          <button onClick={()=>setScreen("home")} style={{width:"100%", padding:12, background:"transparent", color:"white", border:"1px solid #555", borderRadius:12, marginTop:10, cursor:"pointer"}}>Guest Me Khelo</button>
          <p style={{fontSize:11, opacity:0.5, marginTop:10}}>Sirf Masti Ke Liye • Koi Asli Paisa Nahi • 18+</p>
        </div>
        <p style={{marginTop:15, fontSize:13}}>🔥 10,000+ Players Khel Rahe Hai</p>
        <div style={{textAlign:"center", padding:"14px", fontWeight:"900", letterSpacing:"6px", color:"#FFD700", fontSize:"20px"}}>SHAKTI</div>
      </main>
    );
  }
if (screen === "wingo") {
  return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10}}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#ef4444"}}>🎯 WINGO</h1><div style={{fontSize:80, background:"#1e1e30", padding:20, borderRadius:20}}>{wingoNum}</div><p style={{fontWeight:"bold"}}>{wingoMsg}</p><p>Apna Number Chuno (0-9):</p><div style={{display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:8}}>{[0,1,2,3,4,5,6,7,8,9].map(n=><button key={n} onClick={()=>setWingoChoice(n)} style={{padding:15, borderRadius:12, border:"none", background: wingoChoice===n ? "#ef4444" : "#2a2a3f", color:"white", fontWeight:"900", fontSize:18}}>{n}</button>)}</div><div className="bet-controls" style={{justifyContent:"center", marginTop:15}}>{[50,100,250].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}</div><button onClick={playWingo} className="play-button" style={{marginTop:15}}>PLAY WINGO 🎯</button></main>);
}
if (screen === "chicken") {
  return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10}}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#facc15"}}>🐔 CHICKEN ROAD</h1><p style={{fontWeight:"bold"}}>{chickenMsg}</p><div style={{fontSize:50, background:"#1e1e30", padding:20, borderRadius:20, margin:"10px 0"}}>{"🏠"+"➡️".repeat(chickenPos)+"🐔"+"🎯".repeat(5-chickenPos)}</div><p>Step: {chickenPos}/5</p><div style={{display:"flex", gap:10}}><button onClick={startChicken} className="play-button" style={{flex:1}}>START 🐔</button><button onClick={moveChicken} style={{flex:1, padding:15, background:"#facc15", border:"none", borderRadius:12, fontWeight:"900"}}>AAGE JAO ➡️</button><button onClick={cashoutChicken} style={{flex:1, padding:15, background:"#22c55e", border:"none", borderRadius:12, fontWeight:"900"}}>CASHOUT 💰</button></div></main>);
}
if (screen === "vortex") {
  return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10}}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#06b6d4"}}>🌀 VORTEX</h1><div style={{fontSize:100, background:"#1e1e30", padding:30, borderRadius:20}}>{vortexResult}</div><p style={{fontWeight:"bold"}}>{vortexMsg}</p><div className="bet-controls" style={{justifyContent:"center"}}>{[50,100,250].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}</div><button onClick={spinVortex} className="play-button" style={{marginTop:15}}>SPIN 🌀</button></main>);
}
if (screen === "dragontiger") {
  return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10}}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#f97316"}}>🐉 DRAGON TIGER 🐯</h1><div style={{display:"flex", gap:15, justifyContent:"center", margin:"15px 0"}}><div style={{background:"#dc2626", padding:20, borderRadius:15, flex:1}}><div style={{fontSize:40}}>🐉</div><div>DRAGON</div><div style={{fontSize:30, fontWeight:"900"}}>{dtDragon}</div></div><div style={{background:"#f97316", padding:20, borderRadius:15, flex:1}}><div style={{fontSize:40}}>🐯</div><div>TIGER</div><div style={{fontSize:30, fontWeight:"900"}}>{dtTiger}</div></div></div><p style={{fontWeight:"bold"}}>{dtMsg}</p><div style={{display:"flex", gap:10}}><button onClick={()=>setDtChoice("Dragon")} style={{flex:1, padding:15, borderRadius:12, border:"none", background: dtChoice==="Dragon" ? "#dc2626" : "#2a2a3f", color:"white", fontWeight:"900"}}>DRAGON 🐉</button><button onClick={()=>setDtChoice("Tiger")} style={{flex:1, padding:15, borderRadius:12, border:"none", background: dtChoice==="Tiger" ? "#f97316" : "#2a2a3f", color:"white", fontWeight:"900"}}>TIGER 🐯</button></div><div className="bet-controls" style={{justifyContent:"center", marginTop:15}}>{[50,100,250].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}</div><button onClick={playDT} className="play-button" style={{marginTop:15}}>PLAY 🐉🐯</button></main>);
}
if (screen === "bigsmall") {
  return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10}}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#10b981"}}>🎲 BIG SMALL</h1><div style={{fontSize:60, background:"#1e1e30", padding:20, borderRadius:20}}>🎲 {bsDice[0]} - 🎲 {bsDice[1]} = {bsDice[0]+bsDice[1]}</div><p style={{fontWeight:"bold"}}>{bsMsg}</p><div style={{display:"flex", gap:10, marginTop:15}}><button onClick={()=>setBsChoice("SMALL")} style={{flex:1, padding:20, borderRadius:15, border:"none", background: bsChoice==="SMALL" ? "#10b981" : "#2a2a3f", color:"white", fontWeight:"900"}}>SMALL<br/><small>2-6</small></button><button onClick={()=>setBsChoice("BIG")} style={{flex:1, padding:20, borderRadius:15, border:"none", background: bsChoice==="BIG" ? "#10b981" : "#2a2a3f", color:"white", fontWeight:"900"}}>BIG<br/><small>7-12</small></button></div><div className="bet-controls" style={{justifyContent:"center", marginTop:15}}>{[50,100,250].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}</div><button onClick={playBS} className="play-button" style={{marginTop:15}}>ROLL 🎲</button></main>);
}
  if (screen === "home") {
    return (
      <main className="shell" style={{padding:20}}>
        <header className="topbar">
          <div className="brand"><div className="brand-mark">7</div><div><b>UP DOWN <span>PRO</span></b><small>THE DICE CLUB • SHAKTI</small></div></div>
          <div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div>
        </header>
        <div style={{background:"linear-gradient(90deg,#FFD700,#FF6B00)", color:"#000", padding:15, borderRadius:15, marginTop:15, display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <div><b style={{fontSize:18}}>🎁 DAILY BONUS</b><div>Roz 100 Coins Free Lo</div></div>
          <button onClick={()=>{setCoins(c=>c+100); alert("100 Coins Mil Gaye!");}} style={{background:"#000", color:"#FFD700", border:"none", padding:"10px 15px", borderRadius:10, fontWeight:"900", cursor:"pointer"}}>CLAIM</button>
        </div>
        <h2 style={{marginTop:20}}>🔥 Trending Games - 4 Games</h2>
        <div onClick={()=>setScreen("game")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer", border:"1px solid #FFD700"}}>
          <div style={{background:"linear-gradient(90deg,#6a11cb,#2575fc)", padding:20, display:"flex", justifyContent:"space-between", alignItems:"center"}}><div><h2 style={{margin:0}}>🎲 7 Up Down PRO</h2><p style={{margin:"5px 0", opacity:0.9}}>2x - 4x Tak Jeeto • Live: 1,234</p></div><div style={{fontSize:50}}>🎲</div></div>
          <div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.8 • 10K+ Plays</span><button style={{background:"#FFD700", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900"}}>PLAY ▶</button></div>
        </div>
        <div onClick={()=>setScreen("color")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer"}}>
          <div style={{background:"linear-gradient(90deg,#ff416c,#ff4b2b)", padding:20, display:"flex", justifyContent:"space-between", alignItems:"center"}}><div><h2 style={{margin:0}}>🎨 Color Prediction</h2><p style={{margin:"5px 0", opacity:0.9}}>Red / Green / Blue • 2x Jeeto</p></div><div style={{fontSize:50}}>🎨</div></div>
          <div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.7 • 8K+ Plays</span><button style={{background:"#FFD700", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900"}}>PLAY ▶</button></div>
        </div>
        <div onClick={()=>setScreen("mines")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer", border:"1px solid #22c55e"}}>
          <div style={{background:"linear-gradient(90deg,#11998e,#38ef7d)", padding:20, display:"flex", justifyContent:"space-between", alignItems:"center"}}><div><h2 style={{margin:0}}>💣 Mines Pro</h2><p style={{margin:"5px 0", opacity:0.9}}>Bomb Se Bacho • 5x Tak Jeeto • NEW</p></div><div style={{fontSize:50}}>💣</div></div>
          <div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.9 • HOT 🔥</span><button style={{background:"#22c55e", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900"}}>PLAY ▶</button></div>
        </div>
        <div onClick={()=>setScreen("colormatch")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer", border:"1px solid #a855f7"}}>
          <div style={{background:"linear-gradient(90deg,#8e2de2,#4a00e0)", padding:20, display:"flex", justifyContent:"space-between", alignItems:"center"}}><div><h2 style={{margin:0}}>🎨 Colour Matching</h2><p style={{margin:"5px 0", opacity:0.9}}>Dimag Wala Game • Fast • NEW</p></div><div style={{fontSize:50}}>🧠</div></div>
          <div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.8 • NEW</span><button style={{background:"#a855f7", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900", color:"white"}}>PLAY ▶</button></div>
        </div>
        <div style={{background:"#1e1e30", borderRadius:20, padding:20, opacity:0.6, textAlign:"center"}}><h3 style={{margin:0}}>🎡 Spin Wheel</h3><p>Jald Aa Raha Hai...</p></div>
        <div style={{textAlign:"center", padding:"14px", fontWeight:"900", letterSpacing:"6px", color:"#FFD700", fontSize:"20px"}}>SHAKTI</div>
        <button onClick={()=>setScreen("login")} style={{width:"100%", marginTop:10, background:"transparent", color:"white", border:"1px solid #555", padding:10, borderRadius:10, cursor:"pointer"}}>Logout</button>
      </main>
    );
  }

  if (screen === "color") {
    return (
      <main className="shell" style={{padding:20, textAlign:"center"}}>
        <header className="topbar">
          <button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10, cursor:"pointer"}}>⬅ Back</button>
          <div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div>
        </header>
        <h1 style={{color:"#FFD700"}}>🎨 COLOR PREDICTION</h1>
        <div style={{fontSize:90, background:"#1e1e30", padding:20, borderRadius:20, margin:"15px 0"}}>{colorResult==="Red"?"🔴":colorResult==="Green"?"🟢":colorResult==="Blue"?"🔵":"❓"}</div>
        <p style={{fontWeight:"bold"}}>{colorMsg}</p>
        <div style={{display:"flex", gap:10, marginTop:15}}>
          {["Red","Green","Blue"].map(c=>(
            <button key={c} onClick={()=>setColorChoice(c)} style={{flex:1, padding:15, borderRadius:15, border:"none", background: colorChoice===c ? c.toLowerCase() : "#2a2a3f", color:"white", fontWeight:"900", cursor:"pointer"}}>{c}</button>
          ))}
        </div>
        <div className="bet-controls" style={{marginTop:15}}>
          {[50, 100, 250, 500].map(n => <button key={n} onClick={() => {setBet(n);setCustomBet("");}} className={`chip ${currentBet === n ? "active" : ""}`}>{n}</button>)}
        </div>
        <button onClick={playColor} className="play-button" style={{marginTop:15}}>PLAY COLOR 🎨</button>
      </main>
    );
  }

  if (screen === "mines") {
    return (
      <main className="shell" style={{padding:20, textAlign:"center"}}>
        <header className="topbar">
          <button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10, cursor:"pointer"}}>⬅ Back</button>
          <div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div>
        </header>
        <h1 style={{color:"#22c55e"}}>💣 MINES PRO</h1>
        <p style={{fontWeight:"bold"}}>{minesMsg}</p>
        <p>Bet: 🪙 {currentBet} | Jeet: 🪙 {minesWin} | Safe: {revealed.filter(i=>!mines.includes(i)).length}</p>
        <div style={{display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:8, maxWidth:340, margin:"15px auto"}}>
          {Array.from({length:25}, (_,i)=>{
            const isRev = revealed.includes(i);
            const isBomb = mines.includes(i);
            return <button key={i} onClick={()=>clickMine(i)} style={{aspectRatio:"1", fontSize:22, borderRadius:12, border:"none", background: isRev ? (isBomb ? "#ef4444" : "#22c55e") : "#2a2a3f", color:"white", cursor:"pointer"}}>{isRev ? (isBomb ? "💣" : "💎") : "?"}</button>
          })}
        </div>
        <div className="bet-controls" style={{justifyContent:"center"}}>
          {[50,100,250].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}
        </div>
        <div style={{display:"flex", gap:10, marginTop:15}}>
          <button onClick={startMines} className="play-button" style={{flex:1}}>START 💣</button>
          <button onClick={cashoutMines} style={{flex:1, padding:15, background:"#22c55e", border:"none", borderRadius:12, fontWeight:"900", fontSize:16}}>CASHOUT 💰</button>
        </div>
        <p style={{fontSize:12, opacity:0.6, marginTop:10}}>3 Bomb Chhupe Hai • Jitna Aage Jaoge Utna Zyada Jeetoge</p>
      </main>
    );
  }

  if (screen === "colormatch") {
    return (
      <main className="shell" style={{padding:20, textAlign:"center"}}>
        <header className="topbar">
          <button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10, cursor:"pointer"}}>⬅ Back</button>
          <div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div>
        </header>
        <h1 style={{color:"#a855f7"}}>🧠 COLOUR MATCHING</h1>
        <p>Score: {matchScore} | Sahi = +20 Coins | Galat = -10 Coins</p>
        <p style={{fontWeight:"bold"}}>{matchMsg}</p>
        <div onClick={()=>setScreen("wingo")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer", border:"1px solid #ef4444"}}><div style={{background:"linear-gradient(90deg,#ff0844,#ffb199)", padding:20, display:"flex", justifyContent:"space-between"}}><div><h2 style={{margin:0}}>🔴 Wingo</h2><p style={{margin:"5px 0"}}>Number Guess • 8x Tak Jeeto • HOT</p></div><div style={{fontSize:50}}>🎯</div></div><div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.9 • HOT</span><button style={{background:"#ef4444", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900", color:"white"}}>PLAY ▶</button></div></div>

<div onClick={()=>setScreen("chicken")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer", border:"1px solid #facc15"}}><div style={{background:"linear-gradient(90deg,#f59e0b,#facc15)", padding:20, display:"flex", justifyContent:"space-between"}}><div><h2 style={{margin:0}}>🐔 Chicken Road</h2><p style={{margin:"5px 0"}}>Murgi Ko Bachao • 3x Tak Jeeto</p></div><div style={{fontSize:50}}>🐔</div></div><div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.8 • FUN</span><button style={{background:"#facc15", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900"}}>PLAY ▶</button></div></div>

<div onClick={()=>setScreen("vortex")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer", border:"1px solid #06b6d4"}}><div style={{background:"linear-gradient(90deg,#06b6d4,#3b82f6)", padding:20, display:"flex", justifyContent:"space-between"}}><div><h2 style={{margin:0}}>🌀 Vortex</h2><p style={{margin:"5px 0"}}>Spin & Win • 5x Tak Jeeto</p></div><div style={{fontSize:50}}>🌀</div></div><div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.7</span><button style={{background:"#06b6d4", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900", color:"white"}}>PLAY ▶</button></div></div>

<div onClick={()=>setScreen("dragontiger")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer", border:"1px solid #f97316"}}><div style={{background:"linear-gradient(90deg,#dc2626,#f97316)", padding:20, display:"flex", justifyContent:"space-between"}}><div><h2 style={{margin:0}}>🐉 Dragon Tiger</h2><p style={{margin:"5px 0"}}>Dragon vs Tiger • 2x Jeeto • LIVE</p></div><div style={{fontSize:50}}>🐉</div></div><div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.9 • LIVE</span><button style={{background:"#f97316", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900", color:"white"}}>PLAY ▶</button></div></div>

<div onClick={()=>setScreen("bigsmall")} style={{background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:15, cursor:"pointer", border:"1px solid #10b981"}}><div style={{background:"linear-gradient(90deg,#059669,#10b981)", padding:20, display:"flex", justifyContent:"space-between"}}><div><h2 style={{margin:0}}>🎲 Big Small</h2><p style={{margin:"5px 0"}}>Dice Big Ya Small • 2x Jeeto</p></div><div style={{fontSize:50}}>🎲</div></div><div style={{padding:12, display:"flex", justifyContent:"space-between"}}><span>⭐ 4.8</span><button style={{background:"#10b981", border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900", color:"white"}}>PLAY ▶</button></div></div>
        <div style={{background:"#1e1e30", padding:30, borderRadius:20, margin:"15px 0"}}>
          <div style={{fontSize:12, opacity:0.7}}>IS WORD KA COLOUR KYA HAI?</div>
          <div style={{fontSize:60, fontWeight:"900", color: matchColor}}>{matchWord}</div>
          <div style={{fontSize:12, opacity:0.6}}>Word mat dekho, Colour dekho!</div>
        </div>
        <div style={{display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:10}}>
          <button onClick={()=>checkMatch("red")} style={{padding:20, background:"red", border:"none", borderRadius:15, color:"white", fontWeight:"900", fontSize:18}}>🔴 RED</button>
          <button onClick={()=>checkMatch("green")} style={{padding:20, background:"green", border:"none", borderRadius:15, color:"white", fontWeight:"900", fontSize:18}}>🟢 GREEN</button>
          <button onClick={()=>checkMatch("blue")} style={{padding:20, background:"blue", border:"none", borderRadius:15, color:"white", fontWeight:"900", fontSize:18}}>🔵 BLUE</button>
          <button onClick={()=>checkMatch("orange")} style={{padding:20, background:"orange", border:"none", borderRadius:15, color:"white", fontWeight:"900", fontSize:18}}>🟡 YELLOW</button>
        </div>
        <button onClick={newMatchRound} style={{width:"100%", padding:12, background:"transparent", color:"white", border:"1px solid #555", borderRadius:12, marginTop:15}}>Next Round ⏭️</button>
      </main>
    );
  }

  return <main className="shell">
    <header className="topbar">
      <button onClick={()=>setScreen("home")} style={{background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10, cursor:"pointer"}}>⬅ HOME</button>
      <div className="brand"><div className="brand-mark">7</div><div><b>UP DOWN <span>PRO</span></b><small>THE DICE CLUB</small></div></div>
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
    <footer><div className="brand small-brand"><div className="brand-mark">7</div><b>UP DOWN <span>PRO</span></b></div><p>Demo game · Virtual coins only · Play responsibly</p><small>© {new Date().getFullYear()} 7 UP DOWN PRO</small></footer>
    <div style={{textAlign:"center", padding:"14px", fontWeight:"900", letterSpacing:"6px", color:"#FFD700", fontSize:"20px"}}>SHAKTI</div>
  </main>;
}
