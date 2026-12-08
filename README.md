# 7 UP DOWN VIP

Premium, responsive 7 Up Down demo game. It uses **virtual coins only**; coins have no cash value and there are no deposits or withdrawals.

## Requirements
- Node.js 18 or newer
- npm
- For Android packaging: Android Studio + Android SDK

## Run locally
From the project root:

```bash
npm install
npm --prefix client install
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The API/socket server runs on `http://localhost:4000`.

## Production web build

```bash
npm run build
npm start
```

Open `http://localhost:4000`. The Express server serves the built client and API.

## Android app (Capacitor)

1. Build the web app: `npm run build`
2. From the `client` folder, add Android once: `cd client && npx cap add android`
3. Still in `client`, copy the built web files: `npx cap sync android`
4. Open Android Studio: `npx cap open android`
5. Build an APK from Android Studio.

For a phone to reach your online game server, deploy the Node server to a public HTTPS host and set `VITE_API_URL` to that server URL before building the client. Rebuild and run `npx cap sync android` after changing it. Do not use `localhost` as the API URL in a published Android app.

## Online deployment
Deploy the project on a Node.js host that supports persistent storage and WebSockets. Set `PORT` if the host requires it. The server writes demo player balances and recent rounds to `server/data.json`; use persistent disk storage if you want balances to survive redeploys. For production, add proper authentication, database storage, request rate limits, HTTPS, monitoring, and stricter CORS origins.

## Rules
- Two server-generated dice are rolled.
- Total 2–6 = 7 DOWN; total 7 = LUCKY 7; total 8–12 = 7 UP.
- A correct 7 UP / 7 DOWN pick returns the stake plus equal profit (1:1 profit).
- A correct Lucky 7 pick returns 4x stake as profit.
- A wrong pick loses the stake.
- Minimum bet 10, maximum bet 5,000 virtual coins.

## Important
This is a learning/demo project, not a real-money gambling product. Do not add cash deposits, withdrawals, or real-money wagering without obtaining qualified legal and regulatory advice and complying with all applicable laws.
