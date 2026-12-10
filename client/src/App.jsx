  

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

export default function App() {
  const [player, setPlayer] = useState(
    localStorage.getItem("vip_name") || ""
  );
  const [playerId, setPlayerId] = useState(
    localStorage.getItem("vip_player_id") || ""
  );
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
      const data = await request(
        "/api/state?playerId=" + encodeURIComponent(id)
      );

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
      setDice([
        Math.ceil(Math.random() * 6),
        Math.ceil(Math.random() * 6)
      ]);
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
        body: JSON.stringify({
          playerId,
          choice,
          amount: stake
        })
      });

      const result = data.result;

      setDice(result.dice);
      setCoins(data.player.coins);
      setHistory(old => [result, ...old].slice(0, 20));

      if (result.won) {
        setMessage(
          `🎉 YOU WON! +${result.profit} coins`
        );
      } else {
        setMessage(
          `😔 YOU LOST! Dice total: ${result.total}`
        );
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
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your player name"
              maxLength={20}
            />
            <button type="submit" disabled={loading}>
              {loading ? "CONNECTING..." : "ENTER GAME →"}
            </button>
          </form>

          <small>Virtual coins only • No real-money deposits</small>
        </div>
      </main>
    );
  }

  const activeGameData = games.find(g => g.id === activeGame) || games[0];

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">🎲 7 UP <span>DOWN PRO</span></div>
        <div className="wallet">
          🪙 {coins.toLocaleString("en-IN")}
        </div>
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
          {games.map(game => (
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
          <span>{activeGame === "seven" ? "SERVER GAME" : "GAME SELECTED"}</span>
        </div>

        {activeGame === "seven" ? (
          <>
            <div className="dice-area">
              <div className={`die ${rolling ? "shake" : ""}`}>
                {dice[0]}
              </div>
              <div className="plus">+</div>
              <div className={`die ${rolling ? "shake" : ""}`}>
                {dice[1]}
              </div>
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
            />

            <button
              className="play-button"
              onClick={play}
              disabled={rolling}
            >
              {rolling ? "ROLLING DICE..." : "ROLL DICE 🎲"}
            </button>

            <small className="demo-note">
              Server-connected demo • Virtual coins only
            </small>
          </>
        ) : (
          <>
            <p className="game-message">{message}</p>
            <div className="dice-area">
              <div className="die">{activeGameData.icon}</div>
            </div>
            <h3>{activeGameData.name} selected</h3>
            <p className="game-message">Ab is game ka panel khul gaya hai. Iska alag gameplay yahan aayega.</p>
            <small className="demo-note">
              Server-connected demo • Virtual coins only
            </small>
          </>
        )}
      </section>

      <section className="section history">
        <div className="section-heading">
          <h2>📜 Recent History</h2>
          <span>LAST 20</span>
        </div>

        {history.length === 0 ? (
          <p className="empty">Your game history will appear here.</p>
        ) : (
          history.map(item => (
            <div className="history-row" key={item.id}>
              <div>
                <b>
                  {Array.isArray(item.dice)
                    ? item.dice.join(" + ")
                    : item.dice} = {item.total}
                </b>
                <small>{item.choice.toUpperCase()}</small>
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

