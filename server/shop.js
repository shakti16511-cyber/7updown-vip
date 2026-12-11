
const express = require("express");
const router = express.Router();

// wallet: virtual money.
// Data resets when the server restarts.
const wallets = new Map();

const items = [
  {
    id: "gold_theme",
    name: "Golden Theme",
    description: "Premium golden game appearance",
    price: 500,
    type: "theme",
    icon: "👑"
  },
  {
    id: "diamond_theme",
    name: "Diamond Theme",
    description: "Luxury diamond appearance",
    price: 1000,
    type: "theme",
    icon: "💎"
  },
  {
    id: "vip_avatar",
    name: "VIP Avatar",
    description: "Exclusive VIP profile avatar",
    price: 300,
    type: "avatar",
    icon: "😎"
  },
  {
    id: "crown_avatar",
    name: "King Avatar",
    description: "Royal king profile avatar",
    price: 700,
    type: "avatar",
    icon: "👑"
  }
];

function getWallet(playerId) {
  if (!wallets.has(playerId)) {
    wallets.set(playerId, {
      coins: 1000,
      owned: [],
      history: []
    });
  }

  return wallets.get(playerId);
}

// GET SHOP ITEMS
router.get("/catalog", (req, res) => {
  res.json({
    success: true,
    items
  });
});

// GET PLAYER WALLET
router.get("/state", (req, res) => {
  const playerId = String(req.query.playerId || "");

  if (!playerId || playerId.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Invalid player ID"
    });
  }

  const wallet = getWallet(playerId);

  res.json({
    success: true,
    coins: wallet.coins,
    owned: wallet.owned,
    history: wallet.history
  });
});

// BUY PREMIUM ITEM WITH DEMO COINS
router.post("/buy", (req, res) => {
  const playerId = String(req.body.playerId || "");
  const itemId = String(req.body.itemId || "");

  if (!playerId || playerId.length > 100) {
    return res.status(400).json({
      success: false,
      message: "Invalid player ID"
    });
  }

  const item = items.find(x => x.id === itemId);

  if (!item) {
    return res.status(404).json({
      success: false,
      message: "Item not found"
    });
  }

  const wallet = getWallet(playerId);

  if (wallet.owned.includes(itemId)) {
    return res.status(409).json({
      success: false,
      message: "Item already purchased"
    });
  }

  if (wallet.coins < item.price) {
    return res.status(400).json({
      success: false,
      message: "Not enough demo coins"
    });
  }

  // Deduct coins on the server
  wallet.coins -= item.price;
  wallet.owned.push(itemId);

  wallet.history.unshift({
    id: Date.now().toString(),
    item: item.name,
    price: item.price,
    date: new Date().toISOString()
  });

  res.json({
    success: true,
    message: "Purchase successful!",
    coins: wallet.coins,
    owned: wallet.owned,
    history: wallet.history
  });
});

module.exports = router;
