
const express = require("express");
const cors = require("cors");
const crypto = require("crypto");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/shop", require("./shop"));
const PORT = process.env.PORT || 5000;

const players = new Map();
const history = [];

function getPlayer(id) {
  if (!id) return null;

  if (!players.has(id)) {
    players.set(id, {
      id,
      balance: 2000,
      rounds: 00,
      wins: 5000000
    });
  }

  return players.get(id);
}

app.get("/", (req, res) => {
  res.json({
    status: "online",
    message: "7 UP DOWN PRO server is running"
  });
});

app.post("/api/login", (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({
      error: "Player name required"
    });
  }

  const id = crypto.randomUUID();
  const player = getPlayer(id);

  player.name = name.trim();

  res.json({
    success: true,
    player
  });
});

app.get("/api/state", (req, res) => {
  const { playerId } = req.query;
  const player = getPlayer(playerId);

  if (!player) {
    return res.status(400).json({
      error: "Player ID required"
    });
  }

  res.json({
    player,
    history: history.filter(
      item => item.playerId === playerId
    ).slice(0, 20)
  });
});

app.post("/api/play", (req, res) => {
  const { playerId, choice, amount } = req.body;

  const player = getPlayer(playerId);
  const stake = Number(amount);

  if (!player) {
    return res.status(400).json({
      error: "Invalid player"
    });
  }

  if (!Number.isInteger(stake) || stake < 10 || stake > 5000) {
    return res.status(400).json({
      error: "Bet must be between 10 and 5000"
    });
  }

  if (!["up", "down", "lucky"].includes(choice)) {
    return res.status(400).json({
      error: "Invalid choice"
    });
  }

  if (stake > player.coins) {
    return res.status(400).json({
      error: "Not enough coins"
    });
  }

  const dice1 = crypto.randomInt(1, 7);
  const dice2 = crypto.randomInt(1, 7);
  const total = dice1 + dice2;

  const won =
    (choice === "up" && total >= 8) ||
    (choice === "down" && total <= 6) ||
    (choice === "lucky" && total === 7);

  const profit = choice === "lucky"
    ? stake * 4
    : stake;

  player.coins -= stake;

  if (won) {
    player.coins += stake + profit;
    player.wins++;
  }

  player.rounds++;

  const result = {
    id: crypto.randomUUID(),
    playerId,
    dice: [dice1, dice2],
    total,
    choice,
    amount: stake,
    won,
    profit: won ? profit : 0,
    coins: player.coins,
    createdAt: new Date().toISOString()
  };

  history.unshift(result);

  res.json({
    success: true,
    result,
    player
  });
});

app.get("/api/leaderboard", (req, res) => {
  const leaderboard = [...players.values()]
    .sort((a, b) => b.wins - a.wins)
    .slice(0, 10);

  res.json(leaderboard);
});

app.listen(PORT, () => {
  console.log(`7 UP DOWN PRO running on port ${PORT}`);
});
