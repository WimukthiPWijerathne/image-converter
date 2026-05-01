# ImageShift — Image Format Converter

Convert images between **JPG, PNG, WEBP, AVIF, GIF, TIFF, and BMP** instantly.  
Everything is processed **in-memory** — no files are ever written to disk or stored anywhere.

## Features

- Drag-and-drop or click-to-browse upload
- Auto-detects input format and filters the dropdown so you only see valid conversion targets
- Animated progress bar during conversion
- One-click download of the converted file
- Works on desktop and mobile

## Run Locally

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

> **Note:** `sharp` includes native binaries. Installation may take a moment.

## Project Structure

```
image-converter/
├── server.js      # Express server + embedded frontend (single file)
├── package.json   # Dependencies & start script
└── README.md      # This file
```

## Deploy for Free

### Railway
1. Push this folder to a GitHub repo.
2. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo**.
3. Railway auto-detects Node.js. Set the **Start Command** to `npm start`.
4. Deploy — done.

### Render
1. Push to GitHub.
2. Go to [render.com](https://render.com) → **New → Web Service**.
3. Connect your repo. Set **Build Command** to `npm install` and **Start Command** to `node server.js`.
4. Choose the free tier and deploy.

## License

MIT
