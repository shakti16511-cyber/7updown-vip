  
import React, { useEffect, useState } from "react";
import "./style.css";

const games = [
  { id: "seven", name: "7 Up Down", icon: "🎲", tag: "POPULAR" },
  { id: "wingo", name: "Wingo", icon: "🎯", tag: "SOON" },
  { id: "dragon", name: "Dragon Tiger", icon: "🐉", tag: "SOON" },
  { id: "mines", name: "Mines", icon: "💣", tag: "SOON" },
  { id: "chicken", name: "Chicken Road", icon: "🐔", tag: "SOON" },
  { id: "color", name: "Color Prediction", icon: "🎨", tag: "SOON" },
  { id: "vortex", name: "Vortex", icon: "🌀", tag: "SOON" },
  { id: "bigsmall", name: "Big Small", icon: "📊", tag: "SOON" },
  { id: "match", name: "Color Match", icon: "🌈", tag: "SOON" }
];

export default function App() {
  const [player, setPlayer] = useState(
    localStorage.getItem("vip_name") || ""
  );
  const [name, setName] = useState("");
  const [coins, setCoins] = useState(() => {
    return Number(localStorage.getItem("vip_coins")) || 1000;
  });
  const [bet, setBet] = useState(50);
  const [choice, setChoice] = useState("up");
  const [dice, setDice] = useState([1, 1]);
  const [rolling, setRolling] = useState(false);
  const [message, setMessage] = useState("Choose your prediction");
  const [history, setHistory] = useState([]);
  const [activeGame, setActiveGame] = useState("seven");

  useEffect(() => {
    localStorage.setItem("vip_coins", String(coins));
  }, [coins]);

  function login(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setPlayer(name.trim());
    localStorage.setItem("vip_name", name.trim());
  }

  function play() {
    if (rolling) return;

    if (!Number.isInteger(Number(bet)) || bet < 10 || bet > 5000) {
      setMessage("Bet 10 se 5000 coins ke beech rakho.");
      return;
    }

    if (bet > coins) {
      setMessage("Coins kam hain!");
      return;
    }

    setRolling(true);
    setMessage("Dice rolling...");
    setCoins(c => c - Number(bet));

    let ticks = 0;
    const animation = setInterval(() => {
      setDice([
        Math.ceil(Math.random() * 6),
        Math.ceil(Math.random() * 6)
      ]);
      ticks++;

      if (ticks >= 12) {
        clearInterval(animation);

        const d1 = Math.ceil(Math.random() * 6);
        const d2 = Math.ceil(Math.random() * 6);
        const total = d1 + d2;

        setDice([d1, d2]);

        const won =
          (choice === "up" && total >= 8) ||
          (choice === "down" && total <= 6) ||
          (choice === "lucky" && total === 7);

        const profit = choice === "lucky"
          ? Number(bet) * 4
          : Number(bet);

        if (won) {
          setCoins(c => c + Number(bet) + profit);
          setMessage(`🎉 YOU WON! +${profit} coins`);
        } else {
          setMessage(`😔 YOU LOST! Dice total: ${total}`);
        }

        setHistory(old => [
          {
            id: Date.now(),
            dice: `${d1} + ${d2}`,
            total,
            choice,
            result: won ? "WIN" : "LOSS",
            amount: won ? profit : Number(bet)
          },
          ...old
        ].slice(0, 10));

        setRolling(false);
      }
    }, 100);
  }

  if (!player) {
    return (
      <main className="login-page">
        <div className="login-card">
          <div className="logo">🎲</div>
          <h1>7 UP DOWN <span>PRO</span></h1>
          <p>WELCOME TO THE GAME</p>
          <form onSubmit={login}>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your player name"
              maxLength={20}
            />
            <button type="submit">ENTER GAME →</button>
          </form>
          <small>Virtual coins only • No real-money deposits</small>
        </div>
      </main>
    );
  }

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
          <p>Ready for your next round?</p>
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
          {games.map(game => (
            <button
              className={`game-card ${activeGame === game.id ? "selected" : ""}`}
              key={game.id}
              onClick={() => {
                if (game.id === "seven") {
                  setActiveGame("seven");
                } else {
                  setMessage(`${game.name} is coming soon!`);
                }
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
          <h2>🎲 7 UP DOWN</h2>
          <span>LIVE DEMO</span>
        </div>

        <div className="dice-area">
          <div className={`die ${rolling ? "shake" : ""}`}>{dice[0]}</div>
          <div className="plus">+</div>
          <div className={`die ${rolling ? "shake" : ""}`}>{dice[1]}</div>
        </div>

        <p className="game-message">{message}</p>

        <h3>Choose your prediction</h3>
        <div className="choices">
          <button
            className={choice === "down" ? "active down" : "down"}
            onClick={() => setChoice("down")}
            disabled={rolling}
          >
            <b>7 DOWN</b>
            <small>Total 2–6 · 1:1</small>
          </button>
          <button
            className={choice === "lucky" ? "active lucky" : "lucky"}
            onClick={() => setChoice("lucky")}
            disabled={rolling}
          >
            <b>LUCKY 7</b>
            <small>Total 7 · 4:1</small>
          </button>
          <button
            className={choice === "up" ? "active up" : "up"}
            onClick={() => setChoice("up")}
            disabled={rolling}
          >
            <b>7 UP</b>
            <small>Total 8–12 · 1:1</small>
          </button>
        </div>

        <h3>Select your virtual bet</h3>
        <div className="bet-options">
          {[50, 100, 250, 500].map(amount => (
            <button
              key={amount}
              className={bet === amount ? "bet-active" : ""}
              onClick={() => setBet(amount)}
              disabled={rolling}
            >
              {amount}
            </button>
          ))}
        </div>

        <input
          className="bet-input"
          type="number"
          min="10"
          max="5000"
          value={bet}
          onChange={e => setBet(Number(e.target.value))}
          disabled={rolling}
          placeholder="Enter bet"
        />

        <button
          className="play-button"
          onClick={play}
          disabled={rolling}
        >
          {rolling ? "ROLLING DICE..." : "ROLL DICE 🎲"}
        </button>
        <small className="demo-note">
          Demo game. Results are random and coins have no cash value.
        </small>
      </section>

      <section className="section history">
        <div className="section-heading">
          <h2>📜 Recent History</h2>
          <span>LAST 10</span>
        </div>

        {history.length === 0 ? (
          <p className="empty">Your game history will appear here.</p>
        ) : (
          history.map(item => (
            <div className="history-row" key={item.id}>
              <div>
                <b>{item.dice} = {item.total}</b>
                <small>{item.choice.toUpperCase()}</small>
              </div>
              <strong className={item.result === "WIN" ? "win" : "loss"}>
                {item.result === "WIN" ? "+" : "-"}{item.amount}
              </strong>
            </div>
          ))
        )}
      </section>

      <footer>
        <b>7 UP DOWN PRO</b>
        <p>Play responsibly • Virtual coins only</p>
        <button onClick={() => {
          localStorage.removeItem("vip_name");
          setPlayer("");
        }}>LOG OUT</button>
      </footer>
    </div>
  );
}
