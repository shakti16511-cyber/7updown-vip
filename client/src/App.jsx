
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
  const [mines, setMines] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [minesOver, setMinesOver] = useState(false);
  const [minesWin, setMinesWin] = useState(0);
  const [minesMsg, setMinesMsg] = useState("Bet lagake START dabao");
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

  const startMines = () => {
    if (currentBet > coins) { setMinesMsg("Coins Khatam!"); return; }
    setCoins(c => c - currentBet);
    const bombIdx = [];
    while (bombIdx.length < 3) { const r = Math.floor(Math.random()*25); if(!bombIdx.includes(r)) bombIdx.push(r); }
    setMines(bombIdx); setRevealed([]); setMinesOver(false); setMinesWin(0); setMinesMsg("Koi ek box kholo! Bomb se bacho!");
  };
  const clickMine = (idx) => {
    if (minesOver || mines.length===0) return;
    if (revealed.includes(idx)) return;
    if (mines.includes(idx)) {
      setMinesOver(true); setMinesMsg(`💥 BOMB! Haar Gaye -${currentBet} Coins`); playLose();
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

  const playWingo = () => {
    if (currentBet > coins) { setWingoMsg("Coins Khatam!"); return; }
    const n = Math.floor(Math.random()*10);
    setWingoNum(n);
    if (n === wingoChoice) { setCoins(c=>c+currentBet*8); setWingoMsg(`🎉 JACKPOT! ${n} Aaya +${currentBet*8}`); playWin(); }
    else { setCoins(c=>c-currentBet); setWingoMsg(`💔 Haar Gaye! ${n} Aaya -${currentBet}`); playLose(); }
  };
  const startChicken = () => {
    if (currentBet > coins) { setChickenMsg("Coins Khatam!"); return; }
    setCoins(c=>c-currentBet); setChickenPos(0); setChickenOver(false); setChickenMsg("Aage badho! Trap se bacho!");
  };
  const moveChicken = () => {
    if (chickenOver) return;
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
  const spinVortex = () => {
    if (currentBet > coins) { setVortexMsg("Coins Khatam!"); return; }
    const items = ["🎁","💎","🪙","🔥","💣","⭐","🎉","❌"];
    const r = items[Math.floor(Math.random()*items.length)];
    setVortexResult(r);
    if (r==="💣"||r==="❌") { setCoins(c=>c-currentBet); setVortexMsg(`💔 Haar Gaye! ${r} Aaya -${currentBet}`); playLose(); }
    else { const winAmt = r==="💎" ? currentBet*5 : r==="🎉" ? currentBet*3 : currentBet*2; setCoins(c=>c+winAmt); setVortexMsg(`🎉 Jeet Gaye! ${r} Aaya +${winAmt}`); playWin(); }
  };
  const playDT = () => {
    if (currentBet > coins) { setDtMsg("Coins Khatam!"); return; }
    const d = Math.floor(Math.random()*13)+1; const t = Math.floor(Math.random()*13)+1;
    setDtDragon(d); setDtTiger(t);
    const winner = d>t ? "Dragon" : t>d ? "Tiger" : "Tie";
    if (winner===dtChoice) { setCoins(c=>c+currentBet*2); setDtMsg(`🎉 Jeet Gaye! Dragon ${d} - Tiger ${t} +${currentBet*2}`); playWin(); }
    else if (winner==="Tie") { setDtMsg(`🤝 Tie! Dragon ${d} - Tiger ${t} Paisa Wapas`); }
    else { setCoins(c=>c-currentBet); setDtMsg(`💔 Haar Gaye! Dragon ${d} - Tiger ${t} -${currentBet}`); playLose(); }
  };
  const playBS = () => {
    if (currentBet > coins) { setBsMsg("Coins Khatam!"); return; }
    const d1 = Math.floor(Math
