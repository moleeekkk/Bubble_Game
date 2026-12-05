# 🎯 Bubble Pop — React Bubble Game

A fast-paced, redesigned browser-based **Bubble Game** built with **React** and **Vite**.  
Test your speed and reflexes by tapping the bubble matching the target **Hit** number before the 60-second timer runs out!

---

## 🚀 Live Demo
👉 https://moleeekkk.github.io/Bubble_Game/

---

## 🎮 How to Play

- A random target number (**Hit**, `0–9`) is shown in the HUD.
- Click or tap the bubble on the board that matches the **Hit** number.
- 🔊 **Bubble Click** → Plays `Bubble.mp3` whenever you tap a bubble.
- ✅ **Correct tap** → Awards **+10** points, generates a fresh board, and updates the target number.
- ❌ **Wrong tap** → Ends the game immediately and shows what you tapped vs. the expected target.
- ⏱ **Time Over** → Plays `TimeOver.mp3` when the 60-second countdown reaches `0`.
- 🔇 Use the **Sound Toggle** button in the top-right corner to mute or unmute audio anytime.

---

## ✨ Features

- ⚛️ **Built with React 19 + Vite** using clean hooks and component state management.
- 🖥️ **Simple Full-Screen UI** — Edge-to-edge layout (`100vw × 100dvh`) with a dynamic bubble grid that automatically fills the available screen space, plus a built-in **Fullscreen** toggle button.
- 🔊 **Sound Effects** — Plays `Bubble.mp3` on bubble clicks and `TimeOver.mp3` when the timer expires, with a mute/unmute toggle.
- 🏆 **High Score Persistence** via `localStorage` with a **New High Score!** badge.
- 📱 **Responsive Layout** tuned for desktop, tablet, and mobile viewports (guaranteed target bubble presence and full timer reset on Play Again).
- 🚀 **GitHub Pages Ready** via both `gh-pages` (`npm run deploy`) and an automated GitHub Actions workflow.

---

## 🛠️ Technologies Used

- **React 19** – UI & game state management
- **Vite** – Fast dev server and production bundling
- **CSS3** – Custom glassmorphic layout, animations, and responsive grid
- **Lucide React** – Crisp HUD & modal icons
- **HTML5 Audio API** – Sound effect playback (`Bubble.mp3` & `TimeOver.mp3`)
- **GitHub Pages / GitHub Actions** – Automated static hosting

---

## 💻 Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Build for production**
   ```bash
   npm run build
   ```

4. **Preview production build**
   ```bash
   npm run preview
   ```

---

## 🌐 Deploying to GitHub Pages

The project is pre-configured with `base: '/Bubble_Game/'` in `vite.config.js` and `"homepage": "https://moleeekkk.github.io/Bubble_Game"` in `package.json`.

### Option 1: GitHub Actions (Automatic on push to `main`)
1. Push your changes to the `main` branch.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` will automatically build and deploy `dist/` to GitHub Pages.

### Option 2: Manual Deploy with `gh-pages`
```bash
npm run deploy
```
Then set **Settings → Pages → Source** to **Deploy from a branch** (`gh-pages` branch).

---

## 📂 Project Structure

```text
BUBBLE-GAME/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── src/
│   ├── assets/
│   │   ├── Bubble.mp3
│   │   └── TimeOver.mp3
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

👤 **moleeekkk**  
GitHub: https://github.com/moleeekkk

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!
