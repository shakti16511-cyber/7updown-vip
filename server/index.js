const express = require("express");
const http = require("http");
const cors = require("cors");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const DB_FILE = path.join(__dirname, "data.json");
const STARTING_COINS = 10000;
let db = { players: {}, history: [] };

try {
  if (fs.existsSync(DB_FILE)) db = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
} catch (e) {
  console.error("Could not read data file; starting fresh.", e.message);
}
function save() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}
function getPlayer(id) {
  if (!/^[a-zA-Z0-9_-]{8,80}$/.test(String(id || ""))) return null;
  if (!db.players[id]) db.players[id] = { coins: STARTING_COINS, rounds: 0, wins: 0 };
  return db.players[id];
}
function publicHistory() { return db.history.slice(0, 12); }

app.get("/api/state", (req, res) => {
  const player = getPlayer(req.query.playerId);
  if (!player) return res.status(400).json({ error: "A valid playerId is required." });
  save();
  res.json({ coins: player.coins, rounds: player.rounds, wins: player.wins, history: publicHistory() });
});

app.post("/api/play", (req, res) => {
  const { playerId, choice, amount } = req.body || {};
  const player = getPlayer(playerId);
  const stake = Number(amount);
  if (!player) return res.status(400).json({ error: "Invalid player session." });
  if (!["down", "seven", "up"].includes(choice)) return res.status(400).json({ error: "Choose 7 UP, 7 DOWN or Lucky 7." });
  if (!Number.isInteger(stake) || stake < 10 || stake > 5000) return res.status(400).json({ error: "Bet must be 10–5000 virtual coins." });
  if (stake > player.coins) return res.status(400).json({ error: "Not enough virtual coins." });

  // Server-side cryptographic dice rolls; the browser cannot choose the outcome.
  const die1 = crypto.randomInt(1, 7);
  const die2 = crypto.randomInt(1, 7);
  const total = die1 + die2;
  const result = total < 7 ? "down" : total === 7 ? "seven" : "up";
  const won = result === choice;
  // Net payout: winning 7 UP/DOWN returns stake + equal profit; Lucky 7 pays 4:1 profit.
  const profit = won ? stake * (choice === "seven" ? 4 : 1) : -stake;
  player.coins += profit;
  player.rounds += 1;
  if (won) player.wins += 1;

  const record = {
    id: crypto.randomUUID(), choice, amount: stake, die1, die2, total,
    result, won, profit, createdAt: new Date().toISOString()
  };
  db.history.unshift({ ...record, playerTag: "Player " + String(playerId).slice(-4) });
  db.history = db.history.slice(0, 50);
  save();

  io.emit("round:update", {
    playerTag: "Player " + String(playerId).slice(-4),
    total, result, won, createdAt: record.createdAt
  });
  res.json({ ...record, coins: player.coins, rounds: player.rounds, wins: player.wins });
});

app.get("/api/health", (_, res) => res.json({ ok: true, game: "7 UP DOWN VIP" }));
app.use(express.static(path.join(__dirname, "../client/dist")));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  const index = path.join(__dirname, "../client/dist/index.html");
  if (fs.existsSync(index)) return res.sendFile(index);
  res.status(404).send("Build the client first: npm run build");
});

io.on("connection", socket => {
  socket.emit("activity:init", publicHistory().slice(0, 8));
});

server.listen(PORT, () => console.log(`7 UP DOWN VIP server running on http://localhost:${PORT}`));