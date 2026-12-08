  import React, { useEffect, useState } from "react";
import { io } from "socket.io-client";

const playSound = (type) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(); const g = ctx.createGain();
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
const card = { background:"#1e1e30", borderRadius:20, overflow:"hidden", marginBottom:14, cursor:"pointer", border:"1px solid #333" };
const topBtn = { background:"#333", color:"white", border:"none", padding:"8px 15px", borderRadius:10, cursor:"pointer" };

export default function App() {
  const [screen, setScreen] = useState("login");
  const [mobile, setMobile] = useState("");
  const [playerId] = useState(() => { let id = localStorage.getItem("vip_player_id"); if (!id) { id = newId(); localStorage.setItem("vip_player_id", id); } return id; });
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
  const [mines, setMines] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [minesOver, setMinesOver] = useState(false);
  const [minesWin, setMinesWin] = useState(0);
  const [minesMsg, setMinesMsg] = useState("Bet lagake START dabao");
  const [matchWord, setMatchWord] = useState("RED");
  const [matchColor, setMatchColor] = useState("blue");
  const [matchMsg, setMatchMsg] = useState("Sahi Colour Pe Click Karo!");
  const [matchScore, setMatchScore] = useState(0);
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
    try { const r = await fetch(`${API}/api/state?playerId=${encodeURIComponent(playerId)}`); const d = await r.json(); if (!r.ok) throw new Error(d.error || "Could not load game."); setCoins(d.coins); setRounds(d.rounds); setWins(d.wins); setHistory(d.history || []); } catch (e) { setError("Server se connection nahi ho raha."); }
  }
  useEffect(() => { loadState(); const socket = io(API, { transports: ["websocket", "polling"] }); socket.on("activity:init", items => setActivity(items || [])); socket.on("round:update", item => setActivity(old => [item, ...old].slice(0, 8))); return () => socket.disconnect(); }, []);

  async function play() {
    if (busy || rolling) return;
    const stake = Number(currentBet);
    if (!Number.isInteger(stake) || stake < 10 || stake > 5000) { setError("Bet 10 se 5000 ke beech hona chahiye."); return; }
    if (stake > coins) { setError("Aapke paas itne coins nahi hain."); return; }
    setError(""); setResult(null); setBusy(true); setRolling(true);
    let tick = 0; const animation = setInterval(() => { setDice([1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]); tick++; if (tick > 12) clearInterval(animation); }, 85);
    try {
      const response = await fetch(`${API}/api/play`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ playerId, choice, amount: stake }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Round failed.");
      await new Promise(resolve => setTimeout(resolve, 1150)); clearInterval(animation);
      setDice([data.die1, data.die2]); playDice(); if (data.won) playWin(); else playLose();
      setCoins(data.coins); setRounds(data.rounds); setWins(data.wins); setHistory(old => [data, ...old].slice(0, 12)); setResult(data);
    } catch (e) { clearInterval(animation); setError(e.message); } finally { setRolling(false); setBusy(false); }
  }
  const playColor = () => { if (currentBet > coins) { setColorMsg("Coins Khatam! Bonus Lo"); return; } const colors = ["Red", "Green", "Blue"]; const res = colors[Math.floor(Math.random() * 3)]; setColorResult(res); if (res === colorChoice) { setCoins(c => c + currentBet * 2); setColorMsg(`🎉 JEET GAYE! ${res} Aaya +${currentBet*2} Coins`); playWin(); } else { setCoins(c => c - currentBet); setColorMsg(`💔 HAAR GAYE! ${res} Aaya -${currentBet} Coins`); playLose(); } };
  const startMines = () => { if (currentBet > coins) { setMinesMsg("Coins Khatam!"); return; } setCoins(c => c - currentBet); const bombIdx = []; while (bombIdx.length < 3) { const r = Math.floor(Math.random()*25); if(!bombIdx.includes(r)) bombIdx.push(r); } setMines(bombIdx); setRevealed([]); setMinesOver(false); setMinesWin(0); setMinesMsg("Koi ek box kholo! Bomb se bacho!"); };
  const clickMine = (idx) => { if (minesOver || mines.length===0) return; if (revealed.includes(idx)) return; if (mines.includes(idx)) { setMinesOver(true); setMinesMsg(`💥 BOMB! Haar Gaye -${currentBet} Coins`); playLose(); setRevealed([...Array(25).keys()]); } else { const newRev = [...revealed, idx]; setRevealed(newRev); const winAmt = Math.floor(currentBet * 0.4 * newRev.length); setMinesWin(winAmt); setMinesMsg(`✅ Safe! Abhi tak +${winAmt} Coins`); playWin(); } };
  const cashoutMines = () => { if (minesOver || revealed.length===0) return; setCoins(c => c + currentBet + minesWin); setMinesMsg(`🎉 Cashout! +${currentBet + minesWin} Coins`); setMinesOver(true); };
  const newMatchRound = () => { const words = ["RED","GREEN","BLUE","YELLOW"]; const cols = ["red","green","blue","orange"]; setMatchWord(words[Math.floor(Math.random()*words.length)]); setMatchColor(cols[Math.floor(Math.random()*cols.length)]); setMatchMsg("Is word ka COLOUR kya hai?"); };
  const checkMatch = (picked) => { const map = { "RED":"red", "GREEN":"green", "BLUE":"blue", "YELLOW":"orange" }; if (picked === map[matchWord]) { setCoins(c=>c+20); setMatchScore(s=>s+1); setMatchMsg(`🎉 Sahi! +20 Coins`); playWin(); setTimeout(newMatchRound, 600); } else { setCoins(c=>Math.max(0,c-10)); setMatchMsg(`💔 Galat! Sahi ${map[matchWord]} tha -10 Coins`); playLose(); setTimeout(newMatchRound, 600); } };
  useEffect(()=>{ newMatchRound(); },[]);
  const playWingo = () => { if (currentBet > coins) { setWingoMsg("Coins Khatam!"); return; } const n = Math.floor(Math.random()*10); setWingoNum(n); if (n === wingoChoice) { setCoins(c=>c+currentBet*8); setWingoMsg(`🎉 JACKPOT! ${n} Aaya +${currentBet*8}`); playWin(); } else { setCoins(c=>c-currentBet); setWingoMsg(`💔 Haar Gaye! ${n} Aaya -${currentBet}`); playLose(); } };
  const startChicken = () => { if (currentBet > coins) { setChickenMsg("Coins Khatam!"); return; } setCoins(c=>c-currentBet); setChickenPos(0); setChickenOver(false); setChickenMsg("Aage badho! Trap se bacho!"); };
  const moveChicken = () => { if (chickenOver || chickenPos >= 5) return; const trap = Math.random() < 0.25; if (trap) { setChickenOver(true); setChickenMsg(`💥 Trap! Murgi gayi -${currentBet}`); playLose(); } else { const np = chickenPos+1; setChickenPos(np); setChickenMsg(`🐔 Aage badh gayi! Step ${np}/5`); playWin(); if(np===5){ setCoins(c=>c+currentBet*3); setChickenMsg(`🎉 WIN! Murgi pahuch gayi +${currentBet*3}`); setChickenOver(true); } } };
  const cashoutChicken = () => { if (chickenOver || chickenPos===0) return; const winAmt = currentBet + chickenPos*20; setCoins(c=>c+winAmt); setChickenMsg(`🎉 Cashout! +${winAmt} Coins`); setChickenOver(true); };
  const spinVortex = () => { if (currentBet > coins) { setVortexMsg("Coins Khatam!"); return; } const items = ["🎁","💎","🪙","🔥","💣","⭐","🎉","❌"]; const r = items[Math.floor(Math.random()*items.length)]; setVortexResult(r); if (r==="💣"||r==="❌") { setCoins(c=>c-currentBet); setVortexMsg(`💔 Haar Gaye! ${r} Aaya -${currentBet}`); playLose(); } else { const winAmt = r==="💎" ? currentBet*5 : r==="🎉" ? currentBet*3 : currentBet*2; setCoins(c=>c+winAmt); setVortexMsg(`🎉 Jeet Gaye! ${r} Aaya +${winAmt}`); playWin(); } };
  const playDT = () => { if (currentBet > coins) { setDtMsg("Coins Khatam!"); return; } const d = Math.floor(Math.random()*13)+1; const t = Math.floor(Math.random()*13)+1; setDtDragon(d); setDtTiger(t); const winner = d>t ? "Dragon" : t>d ? "Tiger" : "Tie"; if (winner===dtChoice) { setCoins(c=>c+currentBet*2); setDtMsg(`🎉 Jeet Gaye! Dragon ${d} - Tiger ${t} +${currentBet*2}`); playWin(); } else if (winner==="Tie") { setDtMsg(`🤝 Tie! Dragon ${d} - Tiger ${t}`); } else { setCoins(c=>c-currentBet); setDtMsg(`💔 Haar Gaye! Dragon ${d} - Tiger ${t} -${currentBet}`); playLose(); } };
  const playBS = () => { if (currentBet > coins) { setBsMsg("Coins Khatam!"); return; } const d1 = Math.floor(Math.random()*6)+1; const d2 = Math.floor(Math.random()*6)+1; const total = d1+d2; setBsDice([d1,d2]); const res = total>=7 ? "BIG" : "SMALL"; if (res===bsChoice) { setCoins(c=>c+currentBet*2); setBsMsg(`🎉 Jeet Gaye! Total ${total} - ${res} +${currentBet*2}`); playWin(); } else { setCoins(c=>c-currentBet); setBsMsg(`💔 Haar Gaye! Total ${total} - ${res} -${currentBet}`); playLose(); } };
  const options = [ { id: "down", title: "7 DOWN", sub: "Total 2–6", icon: "↓", odds: "1:1" }, { id: "seven", title: "LUCKY 7", sub: "Total exactly 7", icon: "✦", odds: "4:1" }, { id: "up", title: "7 UP", sub: "Total 8–12", icon: "↑", odds: "1:1" } ];

  if (screen === "login") {
    return (<main className="shell" style={{display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"100vh", textAlign:"center", padding:20, background:"radial-gradient(circle at top, #2a1a00, #0f0f1a)"}}>
      <div style={{fontSize:80, filter:"drop-shadow(0 0 20px #FFD700)"}}>🎲</div>
      <h1 style={{fontSize:42, margin:"10px 0", color:"#FFD700", lineHeight:1, textShadow:"0 0 20px #FFD70066"}}>7 UP DOWN<br/>PRO</h1>
      <p style={{opacity:0.9}}>🏆 India Ka No.1 Real Casino • 100% Free • SHAKTI</p>
      <div style={{background:"#1e1e30", padding:20, borderRadius:20, width:"100%", maxWidth:340, marginTop:10, border:"1px solid #FFD70055"}}>
        <input value={mobile} onChange={e=>setMobile(e.target.value)} placeholder="📱 Mobile Number Daalo" style={{padding:14, width:"100%", boxSizing:"border-box", borderRadius:12, border:"1px solid #444", background:"#0f0f1a", color:"white", fontSize:16}} />
        <button onClick={()=>setScreen("home")} className="play-button" style={{marginTop:12}}>LOGIN & PLAY 🚀</button>
        <button onClick={()=>setScreen("home")} style={{width:"100%", padding:12, background:"transparent", color:"white", border:"1px solid #555", borderRadius:12, marginTop:10, cursor:"pointer"}}>Guest Me Khelo</button>
        <p style={{fontSize:11, opacity:0.5, marginTop:10}}>Sirf Masti Ke Liye • Koi Asli Paisa Nahi • 18+</p>
      </div>
      <p style={{marginTop:15, fontSize:13}}>🔥 25,431 Players Online Abhi • 💰 Aaj 1,20,000 Coins Bante</p>
      <div style={{textAlign:"center", padding:"14px", fontWeight:"900", letterSpacing:"6px", color:"#FFD700", fontSize:"20px"}}>SHAKTI</div>
    </main>);
  }

  if (screen === "home") {
    const games = [
      {id:"game", title:"7 Up Down PRO", sub:"2x - 4x Tak Jeeto • Live: 12,431", grad:"linear-gradient(90deg,#6a11cb,#2575fc)", emoji:"🎲", tag:"⭐ 4.9 • 50K+ Plays", btn:"#FFD700", hot:true},
      {id:"wingo", title:"Wingo", sub:"Number Guess • 8x Tak • HOT", grad:"linear-gradient(90deg,#ff0844,#ffb199)", emoji:"🎯", tag:"⭐ 4.9 • HOT 🔥", btn:"#ef4444"},
      {id:"dragontiger", title:"Dragon Tiger", sub:"Dragon vs Tiger • LIVE Casino", grad:"linear-gradient(90deg,#dc2626,#f97316)", emoji:"🐉", tag:"⭐ 4.9 • LIVE • 8,932 Watching", btn:"#f97316"},
      {id:"mines", title:"Mines Pro", sub:"Bomb Se Bacho • 5x Tak • Stake Jaisa", grad:"linear-gradient(90deg,#11998e,#38ef7d)", emoji:"💣", tag:"⭐ 4.9 • HOT", btn:"#22c55e"},
      {id:"chicken", title:"Chicken Road", sub:"Murgi Ko Bachao • 3x Tak", grad:"linear-gradient(90deg,#f59e0b,#facc15)", emoji:"🐔", tag:"⭐ 4.8 • FUN", btn:"#facc15"},
      {id:"color", title:"Color Prediction", sub:"Red / Green / Blue • 2x Jeeto", grad:"linear-gradient(90deg,#ff416c,#ff4b2b)", emoji:"🎨", tag:"⭐ 4.8 • 30K+ Plays", btn:"#FFD700"},
      {id:"vortex", title:"Vortex", sub:"Spin & Win • 5x Tak", grad:"linear-gradient(90deg,#06b6d4,#3b82f6)", emoji:"🌀", tag:"⭐ 4.7 • NEW", btn:"#06b6d4"},
      {id:"bigsmall", title:"Big Small", sub:"Dice Big Ya Small • 2x", grad:"linear-gradient(90deg,#059669,#10b981)", emoji:"🎲", tag:"⭐ 4.8 • TRENDING", btn:"#10b981"},
      {id:"colormatch", title:"Colour Matching", sub:"Dimag Wala Game • Fast", grad:"linear-gradient(90deg,#8e2de2,#4a00e0)", emoji:"🧠", tag:"⭐ 4.8 • BRAIN", btn:"#a855f7"},
    ];
    return (<main className="shell" style={{padding:20}}>
      <header className="topbar"><div className="brand"><div className="brand-mark">7</div><div><b>UP DOWN <span>PRO</span></b><small>THE DICE CLUB • SHAKTI</small></div></div><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header>
      <div style={{background:"linear-gradient(90deg,#FFD700,#FF6B00)", color:"#000", padding:15, borderRadius:15, marginTop:15, display:"flex", justifyContent:"space-between", alignItems:"center", boxShadow:"0 10px 30px #FFD70033"}}><div><b style={{fontSize:18}}>🎁 DAILY BONUS • 500 COINS</b><div>Roz 500 Coins Free Lo - Aaj ka bonus baki hai</div></div><button onClick={()=>{setCoins(c=>c+500); alert("500 Coins Mil Gaye!");}} style={{background:"#000", color:"#FFD700", border:"none", padding:"10px 15px", borderRadius:10, fontWeight:"900", cursor:"pointer"}}>CLAIM</button></div>
      <div style={{background:"#1e1e30", borderRadius:15, padding:12, marginTop:12, display:"flex", justifyContent:"space-between", fontSize:13, border:"1px solid #FFD70033"}}><span>🟢 <b>25,431</b> Online</span><span>🏆 <b>Rahul***</b> Won 5,000</span><span>🔥 <b>Live</b></span></div>
      <h2 style={{marginTop:18}}>🔥 Real Casino - 9 Games</h2>
      {games.map(g=>(
        <div key={g.id} onClick={()=>setScreen(g.id)} style={{...card, border: g.hot ? "1px solid #FFD700" : "1px solid #333"}}>
          <div style={{background:g.grad, padding:18, display:"flex", justifyContent:"space-between", alignItems:"center"}}><div><h2 style={{margin:0, fontSize:22}}>{g.emoji} {g.title}</h2><p style={{margin:"5px 0", opacity:0.95, fontSize:13}}>{g.sub}</p><span style={{background:"rgba(0,0,0,0.3)", padding:"3px 8px", borderRadius:10, fontSize:11}}>● LIVE</span></div><div style={{fontSize:48, filter:"drop-shadow(0 0 10px rgba(0,0,0,0.5))"}}>{g.emoji}</div></div>
          <div style={{padding:12, display:"flex", justifyContent:"space-between", alignItems:"center"}}><span>{g.tag}</span><button style={{background:g.btn, border:"none", padding:"8px 20px", borderRadius:10, fontWeight:"900", color: g.btn==="#FFD700"||g.btn==="#facc15" ? "#000" : "white"}}>PLAY ▶</button></div>
        </div>
      ))}
      <div style={{background:"#1e1e30", borderRadius:15, padding:15}}><h3 style={{margin:"0 0 10px 0"}}>🏆 Aaj Ke Top Winners</h3>{[["Rahul***","Wingo","5,200"],["Priya***","Dragon Tiger","4,800"],["Aman***","Mines Pro","3,500"]].map((w,i)=><div key={i} style={{display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid #333"}}><span>#{i+1} {w[0]} • {w[1]}</span><b style={{color:"#FFD700"}}>+{w[2]} 🪙</b></div>)}</div>
      <div style={{textAlign:"center", padding:"14px", fontWeight:"900", letterSpacing:"6px", color:"#FFD700", fontSize:"20px"}}>SHAKTI</div>
      <button onClick={()=>setScreen("login")} style={{width:"100%", marginTop:10, background:"transparent", color:"white", border:"1px solid #555", padding:10, borderRadius:10, cursor:"pointer"}}>Logout</button>
    </main>);
  }

  if (screen === "color") {
    return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={topBtn}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><div style={{background:"#FFD700", color:"#000", padding:"8px", borderRadius:20, fontWeight:"900", margin:"10px 0"}}>🔴 LIVE • 12,456 PLAYERS • PERIOD 2026120801</div><h1 style={{color:"#FFD700"}}>🎨 COLOR PREDICTION</h1><div style={{display:"flex", justifyContent:"center", gap:10}}>{["🔴","🟢","🔵","🟣"].map((e,i)=><div key={i} style={{background:"#1e1e30", padding:10, borderRadius:12, fontSize:22}}>{e}<div style={{fontSize:10, opacity:0.6}}>Last {i+1}</div></div>)}</div><div style={{fontSize:110, background:"linear-gradient(180deg,#2a2a3f,#1a1a2e)", padding:15  
  if (screen === "color") {
    return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={topBtn}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><div style={{background:"#FFD700", color:"#000", padding:"8px", borderRadius:20, fontWeight:"900", margin:"10px 0"}}>🔴 LIVE • 12,456 PLAYERS</div><h1 style={{color:"#FFD700"}}>🎨 COLOR PREDICTION</h1><div style={{fontSize:110, background:"#1e1e30", padding:15, borderRadius:25, border:"2px solid #FFD700", margin:"10px 0"}}>{colorResult==="Red"?"🔴":colorResult==="Green"?"🟢":colorResult==="Blue"?"🔵":"❓"}</div><p style={{fontWeight:"900"}}>{colorMsg}</p><div style={{display:"flex", gap:10}}>{["Red","Green","Blue"].map(c=>(<button key={c} onClick={()=>setColorChoice(c)} style={{flex:1, padding:16, borderRadius:16, border: colorChoice===c ? "3px solid #FFD700" : "none", background: c==="Red"?"#ff416c":c==="Green"?"#00b09b":"#2193b0", color:"white", fontWeight:"900"}}>{c}</button>))}</div><div className="bet-controls" style={{marginTop:12, justifyContent:"center"}}>{[50,100,250,500].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}</div><button onClick={playColor} className="play-button" style={{marginTop:12}}>PLAY NOW 🎨 • WIN {currentBet*2}</button></main>);
  }
  if (screen === "mines") {
    return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={topBtn}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#22c55e"}}>💣 MINES PRO</h1><p style={{fontWeight:"900"}}>{minesMsg}</p><p>Bet: {currentBet} | Win: {minesWin}</p><div style={{display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10, maxWidth:360, margin:"15px auto", background:"#0f0f1a", padding:12, borderRadius:20}}>{Array.from({length:25}, (_,i)=>{ const isRev = revealed.includes(i); const isBomb = mines.includes(i); return <button key={i} onClick={()=>clickMine(i)} style={{aspectRatio:"1", fontSize:24, borderRadius:14, border:"none", background: isRev ? (isBomb ? "#ff416c" : "#22c55e") : "#3a3a5a", color:"white"}}>{isRev ? (isBomb ? "💣" : "💎") : "💎"}</button> })}</div><div className="bet-controls" style={{justifyContent:"center"}}>{[50,100,250].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}</div><div style={{display:"flex", gap:10, marginTop:12}}><button onClick={startMines} className="play-button" style={{flex:1}}>START 💣</button><button onClick={cashoutMines} style={{flex:1, padding:15, background:"#FFD700", border:"none", borderRadius:12, fontWeight:"900"}}>CASHOUT 💰 {currentBet+minesWin}</button></div></main>);
  }
  if (screen === "colormatch") {
    return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={topBtn}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#a855f7"}}>🧠 COLOUR MATCHING</h1><p>Score: {matchScore}</p><p style={{fontWeight:"900"}}>{matchMsg}</p><div style={{background:"#1e1e30", padding:32, borderRadius:25, margin:"15px 0", border:"2px solid #a855f7"}}><div style={{fontSize:12, opacity:0.7}}>IS WORD KA COLOUR KYA HAI?</div><div style={{fontSize:68, fontWeight:"900", color: matchColor}}>{matchWord}</div></div><div style={{display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:12}}><button onClick={()=>checkMatch("red")} style={{padding:22, background:"#ff416c", border:"none", borderRadius:18, color:"white", fontWeight:"900", fontSize:18}}>🔴 RED</button><button onClick={()=>checkMatch("green")} style={{padding:22, background:"#00b09b", border:"none", borderRadius:18, color:"white", fontWeight:"900", fontSize:18}}>🟢 GREEN</button><button onClick={()=>checkMatch("blue")} style={{padding:22, background:"#2193b0", border:"none", borderRadius:18, color:"white", fontWeight:"900", fontSize:18}}>🔵 BLUE</button><button onClick={()=>checkMatch("orange")} style={{padding:22, background:"#f6d365", border:"none", borderRadius:18, color:"white", fontWeight:"900", fontSize:18}}>🟡 YELLOW</button></div></main>);
  }
  if (screen === "wingo") {
    return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={topBtn}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><div style={{background:"linear-gradient(90deg,#ff0844,#ffb199)", padding:12, borderRadius:15, color:"white", fontWeight:"900"}}>🎯 WINGO 1 MIN • PERIOD 2026120801</div><h1 style={{color:"#ef4444"}}>🔴 WINGO</h1><div style={{fontSize:90, fontWeight:"900", background:"#1e1e30", padding:10, borderRadius:"50%", width:150, height:150, margin:"10px auto", display:"flex", alignItems:"center", justifyContent:"center", border:"4px solid #ef4444"}}>{wingoNum}</div><p style={{fontWeight:"900"}}>{wingoMsg}</p><div style={{display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10}}>{[0,1,2,3,4,5,6,7,8,9].map(n=><button key={n} onClick={()=>setWingoChoice(n)} style={{padding:16, borderRadius:"50%", border: wingoChoice===n ? "3px solid #FFD700" : "none", background: n%2===0?"#ef4444":"#22c55e", color:"white", fontWeight:"900", fontSize:20, width:55, height:55}}>{n}</button>)}</div><div className="bet-controls" style={{justifyContent:"center", marginTop:12}}>{[50,100,250].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}</div><button onClick={playWingo} className="play-button" style={{marginTop:12}}>PLAY WINGO 🎯 • WIN {currentBet*8}</button></main>);
  }
  if (screen === "chicken") {
    return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={topBtn}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#facc15"}}>🐔 CHICKEN ROAD</h1><div style={{background:"#2d5016", padding:20, borderRadius:20, border:"2px solid #facc15"}}><div style={{fontSize:52}}>{"🏠"+"—".repeat(chickenPos)+"🐔"+"—".repeat(5-chickenPos)+"🏆"}</div><div style={{display:"flex", justifyContent:"space-between"}}><span>Step {chickenPos}/5</span><span>Multiplier: {(1+chickenPos*0.5).toFixed(1)}x</span></div></div><p style={{fontWeight:"900"}}>{chickenMsg}</p><div style={{display:"flex", gap:10}}><button onClick={startChicken} className="play-button" style={{flex:1, background:"#facc15", color:"#000"}}>START 🐔</button><button onClick={moveChicken} style={{flex:1, padding:15, background:"#22c55e", border:"none", borderRadius:12, fontWeight:"900", color:"white"}}>AAGE ➡️</button><button onClick={cashoutChicken} style={{flex:1, padding:15, background:"#FFD700", border:"none", borderRadius:12, fontWeight:"900"}}>CASHOUT 💰</button></div></main>);
  }
  if (screen === "vortex") {
    return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={topBtn}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><h1 style={{color:"#06b6d4"}}>🌀 VORTEX WHEEL</h1><div style={{fontSize:110, background:"#1e1e30", padding:30, borderRadius:"50%", width:170, height:170, margin:"10px auto", display:"flex", alignItems:"center", justifyContent:"center", border:"4px solid #06b6d4"}}>{vortexResult}</div><p style={{fontWeight:"900", fontSize:17}}>{vortexMsg}</p><div style={{display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8}}>{["💎 5x","🎉 3x","🎁 2x","⭐ 2x","🔥 2x","🪙 2x","💣 LOSE","❌ LOSE"].map((t,i)=><div key={i} style={{background:"#1e1e30", padding:10, borderRadius:10, fontSize:12, fontWeight:"900"}}>{t}</div>)}</div><div className="bet-controls" style={{justifyContent:"center", marginTop:12}}>{[50,100,250].map(n=><button key={n} onClick={()=>{setBet(n);setCustomBet("");}} className={`chip ${currentBet===n?"active":""}`}>{n}</button>)}</div><button onClick={spinVortex} className="play-button" style={{marginTop:12}}>SPIN 🌀 • WIN UP TO 5x</button></main>);
  }
  if (screen === "dragontiger") {
    return (<main className="shell" style={{padding:20, textAlign:"center"}}><header className="topbar"><button onClick={()=>setScreen("home")} style={topBtn}>⬅ Back</button><div className="wallet"><span>VIRTUAL BALANCE</span><b>◈ {money(coins)}</b></div></header><div style={{background:"#FFD700", color:"#000", padding:"8px", borderRadius:20, fontWeight:"900"}}>🐉 LIVE CASINO •
