  {
  "name": "7updown-vip-new",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.1",
    "vite": "^5.0.0"
  }
}import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({ plugins: [react()] })
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SHAKTI VIP - 7 Up Down</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.jsx"></script>
  </body>
</html>
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './style.css'
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
*{margin:0;padding:0;box-sizing:border-box;font-family:Arial,sans-serif}
body{background:#0f0f1a;color:#fff}
.app{max-width:420px;margin:0 auto;padding:15px}
.header{display:flex;justify-content:space-between;background:#1e1e35;padding:12px;border-radius:12px}
.balance{color:#ffd700;font-weight:bold}
.dice-box{text-align:center;margin:20px 0}
.dice{font-size:80px}
.btns{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px}
button{padding:14px;border:none;border-radius:10px;font-weight:bold;cursor:pointer}
.b7{background:#ffd700}.bUp{background:#22c55e;color:#fff}.bDown{background:#ef4444;color:#fff}
.bet-box{display:flex;gap:10px;margin:15px 0;justify-content:center}
.bet-box button{background:#2a2a4a;color:#fff}
.bet-box button.active{background:#ffd700;color:#000}
.play{width:100%;background:#ffd700;font-size:18px}
.history{margin-top:15px;background:#1e1e35;padding:10px;border-radius:10px}
import { useState } from 'react'
export default function App(){
  const [balance,setBalance]=useState(1000)
  const [bet,setBet]=useState(100)
  const [choice,setChoice]=useState('7')
  const [dice,setDice]=useState([1,1])
  const [msg,setMsg]=useState('Apna Bet Lagao - SHAKTI VIP')
  const [history,setHistory]=useState([])
  const play=()=>{
    if(balance<bet){setMsg('Balance Kam Hai!');return}
    const d1=Math.floor(Math.random()*6)+1
    const d2=Math.floor(Math.random()*6)+1
    const total=d1+d2
    setDice([d1,d2])
    let win=false, profit=0
    if(choice==='7' && total===7){win=true;profit=bet*4}
    if(choice==='Up' && total>7){win=true;profit=bet*2}
    if(choice==='Down' && total<7){win=true;profit=bet*2}
    if(win){setBalance(balance+profit);setMsg(`WIN! Total ${total} - +${profit}`)}
    else{setBalance(balance-bet);setMsg(`LOSS! Total ${total} - -${bet}`)}
    setHistory([total,...history].slice(0,8))
  }
  return <div className="app">
    <div className="header"><span>SHAKTI VIP 👑</span><span className="balance">₹ {balance}</span></div>
    <div className="dice-box"><div className="dice">🎲 {dice[0]} - {dice[1]} 🎲</div><h2>Total: {dice[0]+dice[1]}</h2><p>{msg}</p></div>
    <div className="btns">
      <button className="bDown" onClick={()=>setChoice('Down')}>DOWN<br/>2x {choice==='Down'?'✅':''}</button>
      <button className="b7" onClick={()=>setChoice('7')}>7<br/>5x {choice==='7'?'✅':''}</button>
      <button className="bUp" onClick={()=>setChoice('Up')}>UP<br/>2x {choice==='Up'?'✅':''}</button>
    </div>
    <div className="bet-box">{[10,50,100,500].map(v=><button key={v} className={bet===v?'active':''} onClick={()=>setBet(v)}>₹{v}</button>)}</div>
    <button className="play" onClick={play}>PLAY - ₹{bet} on {choice}</button>
    <div className="history"><b>Last Results:</b> {history.join(' , ')}</div>
  </div>
}
