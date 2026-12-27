# Kinesis

An AI-powered, gesture-controlled 3D workspace that runs in the browser. Load a CAD-style model, inspect it, talk to an AI assistant about it, simulate it live, collaborate in real time, and view it in AR on your phone or in VR on a headset. Control it with your hands through your webcam.

<!-- Add a hero screenshot of the home page here -->
![Home page](screenshots/intro.png)
![Home page](screenshots/home1.png)
![Home page](screenshots/home2.png)



---

## Features

| Feature | What it does |
| --- | --- |
| **Model** | Import `.obj` / `.stl` files or pick a sample. Browse and search the part tree, and view part properties. |
| **Camera** | One-click Iso, Front, Side and Top views, plus buttons to rotate, pan, zoom, fit and reset. |
| **Inspect** | Explode view, section cut, and measuring tools. |
| **AI** | Chat with an assistant that can move, scale and explode parts for you. |
| **Simulate** | Live simulation of the model with a heatmap view. |
| **Collab** | Join a room code and share the model, selection and transforms live with other devices. |
| **Devices** | Hand gestures through the webcam, VR on a Quest, AR on an Android phone. |

<!-- Add a screenshot of the workspace here -->
![Workspace](screenshots/home3.png)
![Workspace](screenshots/home4.png)


---

## Requirements

- **Node.js** 18 or newer
- **Python 3** (for the hand tracker) with the packages in `requirements.txt`
- A **webcam** (for hand gestures)
- Optional: an **Android phone with Chrome and ARCore** for AR, a **Meta Quest** for VR

---

## Quick start

```bash
# 1. Install the web app
npm install

# 2. Install the Python packages for hand tracking (once)
npm run setup:python

# 3. Run everything
npm run dev
```

`npm run dev` starts all of this for you, in one command:

- the web app
- the AI service
- the collaboration server
- the gesture bridge
- the Python hand tracker (runs in the background, no extra window)

Open the **https** address it prints:

- On your laptop: `https://localhost:5173`
- On your phone or headset (same Wi-Fi): the `Network` address, for example `https://192.168.1.5:5173`

The first time, your browser shows a certificate warning. Click **Advanced → Proceed**. This is expected: the app uses a local self-signed certificate, which AR and VR require.

<!-- Add a screenshot of the terminal after npm run dev here -->

### Other commands

| Command | What it does |
| --- | --- |
| `npm start` | Builds the app and serves the built copy (with all the same services). Use this if the dev server gives you trouble. |
| `npm run build` | Production build into `dist/`. |
| `npm run tracker` | Runs only the hand tracker. |
| `npm run setup:python` | Installs the Python requirements. |

### Optional settings

Set these as environment variables before `npm run dev`.

| Variable | Effect |
| --- | --- |
| `KINESIS_TRACKER=off` | Don't start the hand tracker. |
| `KINESIS_TRACKER_WINDOW=1` | Show the tracker's camera preview window (for debugging). |
| `KINESIS_PYTHON=<path>` | Use a specific Python executable. |
| `KINESIS_HTTP=1` | Plain http on localhost only (no phone, no AR/VR). |

PowerShell example: `$env:KINESIS_TRACKER="off"; npm run dev`

---

## How to use it

### Open and close sections
The icons on the left (**Model, Inspect, AI, Simulate, Collab, Devices**) each open a panel. Click the same icon, the **×**, or press `Esc` to close it. Your collaboration connection and AI chat stay alive while a panel is closed.

### Load a model
Open **Model**, then either click **Sample models** and pick one, or click **Import model** and choose an `.obj` or `.stl` file.

To add your own sample models, drop `.obj` or `.stl` files into `public/models/`. They appear in the **Sample models** list automatically.

<!-- Add a screenshot of the Model panel here -->
![Model panel](screenshots/model_inspection.png)

### Hand gestures
1. Open **Devices** and click **Enable gestures**. The hand tracker should already be running from `npm run dev`.
2. Select a part first.
3. Then:
   - **Pinch and move** to move the part
   - **Four fingers open or closed** to scale
   - **Thumb and index** to rotate

<!-- Add a screenshot of the Devices panel here -->
![Devices panel](screenshots/model_explode.png)

### Collaboration
1. Open **Collab** on both devices.
2. Enter the **same room code** and press **Join**.
3. The model, selection and moves are shared live.

If two devices are in the same room, whatever one does (including gesture moves) shows up on the other.

### AR on your phone
1. Open the **https** address on an Android phone, using Chrome.
2. Load a model (or join a Collab room that has one).
3. Open **Devices → Start AR**.
4. Move the phone slowly to find a surface, then tap the ring to place the model.
5. Drag to move, pinch to scale, twist with two fingers to rotate.

If AR doesn't start, open **Devices** and tap **Check AR support**. It lists what the phone supports.

- AR needs **Chrome on Android** with **Google Play Services for AR** installed.
- iPhones don't support this kind of AR in the browser.
- The page must be opened over **https**.

<!-- Add a screenshot of AR here -->
![AR](screenshots/AR_VR.png)

### VR on a Quest
Open the **https** address in the Quest browser, load a model, then **Devices → Enter VR**.

---

## Project layout

```
.
├── index.html
├── package.json
├── vite.config.js          # dev server, proxies, and auto-start of services
├── requirements.txt        # Python packages for the hand tracker
├── public/
│   └── models/             # sample models (drop .obj / .stl files here)
├── src/
│   ├── pages/              # Intro, Home, Workspace
│   ├── features/workspace/ # Dock, drawers, panels (Model, Inspect, AI, ...)
│   ├── three/              # 3D scene, AR and VR
│   ├── gesture/            # gesture packets -> model changes
│   ├── collaboration/      # real-time room client
│   └── styles/             # design tokens, fonts, page styles
├── scripts/                # hand tracker launcher
├── ai/                     # AI service
├── collaboration/          # collaboration server
├── bridge/                 # gesture bridge (UDP -> WebSocket)
└── Hand_tracking/          # Python hand tracker
```

### How the pieces talk

```
webcam -> Hand_tracking/hand_tracker.py --UDP :5052--> bridge --WebSocket :8765--> browser
browser <--WebSocket :8790--> collaboration server   (other devices join the same room)
browser <--HTTP :8787--> AI service
```

In development, the browser reaches all of these through the one web address (`/gesture`, `/collab`, `/api`), so a phone only needs the single `https://…:5173` link.

---

## Troubleshooting

**The screen is white or shows `Unexpected token '<'`.**
Check that the `public/` folder only contains `models`, `favicon.svg` and `icons.svg`. A stray copy of `src` or `index.html` inside `public/` makes the browser load raw source files. Delete those extras and restart. When unzipping updates, extract them next to `package.json`, never inside `public/`.

**The phone can't open the page (times out).**
- Use the **Wi-Fi address** shown as `Network` (ignore `169.254.x.x` and virtual-adapter addresses).
- The phone and PC must be on the **same Wi-Fi**.
- Allow **Node.js** through Windows Firewall (Private and Public networks).
- Use **https**, not http.

**`Cannot find package '@vitejs/plugin-basic-ssl'`** (or any missing package).
Run `npm install` again.

**The hand tracker doesn't start.**
Run `npm run setup:python`. The terminal prints the reason if Python or a package is missing. If it exits right after starting, another app may be using the webcam.

**AR button is disabled.**
You need https, Chrome on Android, ARCore support, and a loaded model. Use **Check AR support** in the Devices panel.

**Port already in use.**
Close old terminals running `npm run dev`. On Windows PowerShell:
`Get-Process node | Stop-Process -Force`

---

## Tech

React 18 · Vite 6 · Three.js · WebXR · MediaPipe (Python) · WebSocket · Lenis smooth scroll
